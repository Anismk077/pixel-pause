
/* Pixel Pause : toutes les commandes, réécrites (clavier, souris, doigt, manette).
   L'état des touches est gardé à part : une touche relâchée pendant un dialogue ou quand la fenêtre perd
   le clavier ne reste plus coincée. Le stick et le doigt donnent aussi la force : on peut marcher ou courir. */
function Input() {

    const cv = document.getElementById( 'world' );
    const domTactile = document.getElementById( 'tactile' );
    const domManche = document.getElementById( 'manche' );
    const domPomme = document.getElementById( 'pomme' );
    const domSaut = document.getElementById( 'bouton-saut' );
    const domParler = document.getElementById( 'bouton-parler' );
    const domRecentrer = document.getElementById( 'bouton-recentrer' );
    const domAide = document.getElementById( 'aide-souris' );

    // non vide quand on avance ( lu par le controleur et l'animation )
    var moveKeys = [];

    var params = {
        isSpacePressed: false,
        isTouchScreen: false,
        force: 1 // de 0 à 1
    };

    var blockAction = false ;

    const enJeu = ()=> !gameState.params.isGamePaused ;
    const dialogue = ()=> interaction.isInDialogue();

    ////////////////////
    ///   DÉPLACEMENT
    ////////////////////

    const TOUCHES = {
        KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
        KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down'
    };
    var enfoncees = {};        // code -> true
    var axes = { x: 0, y: 0 }; // stick de la manette, y vers le bas
    var doigt = { x: 0, y: 0 };

    function lireDirection() {

        let x = 0, y = 0 ;
        for ( let c in enfoncees ) {
            const d = TOUCHES[ c ];
            if ( d == 'left' ) x = -1 ; else if ( d == 'right' ) x = 1 ;
            if ( d == 'up' ) y = -1 ; else if ( d == 'down' ) y = 1 ;
        };

        // deux touches opposées : la dernière enfoncée gagne ( l'objet garde l'ordre d'appui )
        let force = x || y ? 1 : 0 ;

        const s = Math.hypot( doigt.x, doigt.y ) > Math.hypot( axes.x, axes.y ) ? doigt : axes ;
        const f = Math.hypot( s.x, s.y );
        if ( !force && f > 0.18 ) { x = s.x ; y = s.y ; force = Math.min( 1, ( f - 0.1 ) / 0.75 ); };

        if ( force && enJeu() ) {
            params.force = force ;
            if ( !moveKeys.length ) moveKeys.push( 'cap' );
            controler.setMoveAngle( true, Math.atan2( x, y ) );
        } else {
            moveKeys.length = 0 ;
            controler.setMoveAngle( false );
        };

    };

    function toutLacher() {
        enfoncees = {};
        axes.x = axes.y = doigt.x = doigt.y = 0 ;
        lacherManche();
        if ( params.isSpacePressed ) relacherAction();
        params.isSpacePressed = false ;
        blockAction = false ;
        lireDirection();
    };

    window.addEventListener( 'blur', toutLacher );
    window.addEventListener( 'ppb-pause', toutLacher );
    document.addEventListener( 'visibilitychange', ()=> { if ( document.hidden ) toutLacher(); } );

    ////////////////////
    ///   ACTION
    ////////////////////

    function appuyerAction() {

        if ( params.isSpacePressed || blockAction ) return ;
        params.isSpacePressed = true ;
        interaction.hideMessage();
        if ( !enJeu() ) return ;
        if ( dialogue() ) { interaction.requestNextLine(); blockPressAction(); }
        else controler.pressAction();

    };

    function relacherAction() {

        if ( !blockAction && enJeu() && !dialogue() ) controler.releaseAction();
        blockAction = false ;
        params.isSpacePressed = false ;

    };

    // l'appui en cours a déjà servi : ne rien faire jusqu'au relâchement
    function blockPressAction() {
        blockAction = true ;
        params.isSpacePressed = false ;
    };

    function parler() {
        if ( !enJeu() ) return ;
        if ( dialogue() ) interaction.requestNextLine();
        else controler.parler();
    };

    ////////////////////
    ///   CLAVIER
    ////////////////////

    const dansUnChamp = ( e )=> /^(INPUT|SELECT|TEXTAREA)$/.test( ( e.target || {} ).tagName || '' );

    window.addEventListener( 'keydown', ( e )=> {

        if ( dansUnChamp( e ) && e.code != 'KeyP' ) return ;

        const d = TOUCHES[ e.code ];

        if ( d ) {

            e.preventDefault();
            if ( e.repeat ) return ;
            if ( dialogue() ) interaction.chooseAnswer( d );
            delete enfoncees[ e.code ];
            enfoncees[ e.code ] = true ;
            lireDirection();
            return ;

        };

        switch ( e.code ) {

            case 'Space' :
                e.preventDefault();
                if ( !e.repeat ) appuyerAction();
                break;

            case 'Enter' :
            case 'KeyE' :
            case 'KeyF' :
                if ( !e.repeat ) parler();
                break;

            case 'KeyC' :
                if ( enJeu() ) cameraControl.recentrer();
                break;

            case 'KeyP' :
            case 'Tab' :
                e.preventDefault();
                if ( !e.repeat ) gameState.reglages();
                break;

        };

    } );

    window.addEventListener( 'keyup', ( e )=> {

        if ( TOUCHES[ e.code ] ) { delete enfoncees[ e.code ]; lireDirection(); }
        else if ( e.code == 'Space' ) relacherAction();

    } );

    ////////////////////
    ///   SOURIS
    ////////////////////

    var souris = null, captureVoulue = false, essaiCapture = 0 ;

    function capturer() {

        if ( params.isTouchScreen || !cv.requestPointerLock || document.pointerLockElement === cv ) return ;
        captureVoulue = true ;
        essaiCapture = performance.now();
        try { const r = cv.requestPointerLock(); if ( r && r.catch ) r.catch( ()=> {} ); } catch ( e ) {};

    };

    function liberer() {
        captureVoulue = false ;
        if ( document.pointerLockElement === cv ) document.exitPointerLock();
    };

    document.addEventListener( 'pointerlockchange', ()=> {
        const pris = document.pointerLockElement === cv ;
        domAide.classList.toggle( 'vu', !pris && !params.isTouchScreen && enJeu() && !dialogue() );
    } );

    cv.addEventListener( 'pointerdown', ( e )=> {
        if ( e.pointerType !== 'mouse' || !enJeu() ) return ;
        if ( dialogue() ) { interaction.requestNextLine(); return };
        souris = { x: e.clientX, y: e.clientY };
        capturer();
    } );

    window.addEventListener( 'pointerup', ( e )=> { if ( e.pointerType === 'mouse' ) souris = null ; } );

    document.addEventListener( 'mousemove', ( e )=> {

        if ( !enJeu() || dialogue() ) return ;

        if ( document.pointerLockElement === cv ) {

            // certains navigateurs envoient un énorme saut juste après la capture
            if ( performance.now() - essaiCapture < 60 ) return ;
            const m = 160, dx = Math.max( -m, Math.min( m, e.movementX || 0 ) ), dy = Math.max( -m, Math.min( m, e.movementY || 0 ) );
            cameraControl.tourner( dx * 0.0026, dy * 0.0021 );

        } else if ( souris ) {

            // capture refusée : on tourne en gardant le bouton enfoncé
            cameraControl.tourner( ( e.clientX - souris.x ) * 0.005, ( e.clientY - souris.y ) * 0.004 );
            souris.x = e.clientX ; souris.y = e.clientY ;

        };

    } );

    cv.addEventListener( 'wheel', ( e )=> { e.preventDefault(); cameraControl.zoomer( Math.exp( e.deltaY * 0.0011 ) ); }, { passive: false } );
    cv.addEventListener( 'contextmenu', ( e )=> e.preventDefault() );

    ////////////////////
    ///   DOIGT
    ////////////////////

    /* moitié gauche : un manche qui apparaît sous le pouce. Partout ailleurs : la caméra.
       Les deux marchent en même temps, avec les boutons en plus. */
    const RAYON = 52 ;
    var pouce = null, regard = null, pincement = 0, ecrans = new Map();

    function initJoystick() {
        params.isTouchScreen = true ;
        document.documentElement.classList.add( 'tactile' );
        montrerTactile( true );
    };

    function montrerTactile( oui ) {
        domTactile.style.display = oui && params.isTouchScreen ? 'block' : 'none' ;
        if ( !oui ) { lacherManche(); doigt.x = doigt.y = 0 ; regard = null ; ecrans.clear(); lireDirection(); };
    };

    function lacherManche() {
        pouce = null ;
        domManche.classList.remove( 'tenu' );
        domManche.style.left = domManche.style.top = '' ;
        domPomme.style.transform = '' ;
    };

    domTactile.addEventListener( 'pointerdown', ( e )=> {

        if ( e.target.closest( 'button' ) ) return ;
        e.preventDefault();
        try { domTactile.setPointerCapture( e.pointerId ); } catch ( er ) {};
        ecrans.set( e.pointerId, { x: e.clientX, y: e.clientY } );

        if ( !pouce && e.clientX < window.innerWidth * 0.45 && e.clientY > window.innerHeight * 0.25 ) {

            pouce = { id: e.pointerId, x: e.clientX, y: e.clientY };
            domManche.classList.add( 'tenu' );
            domManche.style.left = e.clientX + 'px' ;
            domManche.style.top = e.clientY + 'px' ;

        } else if ( !regard ) {

            regard = { id: e.pointerId, x: e.clientX, y: e.clientY };

        };

    } );

    domTactile.addEventListener( 'pointermove', ( e )=> {

        if ( pouce && e.pointerId === pouce.id ) {

            let dx = e.clientX - pouce.x, dy = e.clientY - pouce.y, d = Math.hypot( dx, dy );
            if ( d > RAYON ) {
                // le manche suit le pouce s'il va trop loin
                pouce.x += dx * ( 1 - RAYON / d ); pouce.y += dy * ( 1 - RAYON / d );
                dx *= RAYON / d ; dy *= RAYON / d ;
                domManche.style.left = pouce.x + 'px' ; domManche.style.top = pouce.y + 'px' ;
            };
            domPomme.style.transform = 'translate(' + dx.toFixed( 1 ) + 'px,' + dy.toFixed( 1 ) + 'px)' ;
            doigt.x = dx / RAYON ; doigt.y = dy / RAYON ;
            lireDirection();

        } else if ( regard && e.pointerId === regard.id ) {

            cameraControl.tourner( ( e.clientX - regard.x ) * 0.0075, ( e.clientY - regard.y ) * 0.0055 );
            regard.x = e.clientX ; regard.y = e.clientY ;

        };

    } );

    function finDoigt( e ) {
        ecrans.delete( e.pointerId );
        if ( pouce && e.pointerId === pouce.id ) { lacherManche(); doigt.x = doigt.y = 0 ; lireDirection(); };
        if ( regard && e.pointerId === regard.id ) regard = null ;
    };
    domTactile.addEventListener( 'pointerup', finDoigt );
    domTactile.addEventListener( 'pointercancel', finDoigt );

    function bouton( dom, bas, haut ) {
        dom.addEventListener( 'pointerdown', ( e )=> {
            e.preventDefault(); e.stopPropagation();
            try { dom.setPointerCapture( e.pointerId ); } catch ( er ) {};
            dom.classList.add( 'presse' );
            if ( navigator.vibrate ) navigator.vibrate( 12 );
            bas();
        } );
        const fin = ()=> { if ( !dom.classList.contains( 'presse' ) ) return ; dom.classList.remove( 'presse' ); if ( haut ) haut(); };
        dom.addEventListener( 'pointerup', fin );
        dom.addEventListener( 'pointercancel', fin );
    };
    bouton( domSaut, appuyerAction, relacherAction );
    bouton( domParler, parler );
    bouton( domRecentrer, ()=> cameraControl.recentrer() );

    ////////////////////
    ///   MANETTE
    ////////////////////

    var avant = [];

    function manette( delta ) {

        if ( !navigator.getGamepads ) return ;
        let g = null ;
        for ( let p of navigator.getGamepads() ) if ( p && p.connected ) { g = p ; break ; };
        if ( !g ) { if ( axes.x || axes.y ) { axes.x = axes.y = 0 ; lireDirection(); }; return };

        const b = ( i )=> !!( g.buttons[ i ] && g.buttons[ i ].pressed );
        const neuf = ( i )=> b( i ) && !avant[ i ], fini = ( i )=> !b( i ) && avant[ i ];

        let x = g.axes[ 0 ] || 0, y = g.axes[ 1 ] || 0 ;
        if ( Math.hypot( x, y ) < 0.18 ) x = y = 0 ;
        if ( b( 14 ) ) x = -1 ; if ( b( 15 ) ) x = 1 ; if ( b( 12 ) ) y = -1 ; if ( b( 13 ) ) y = 1 ;

        const jeu = enJeu();

        if ( jeu && dialogue() ) {
            if ( x < -0.5 && !( axes.x < -0.5 ) ) interaction.chooseAnswer( 'left' );
            if ( x > 0.5 && !( axes.x > 0.5 ) ) interaction.chooseAnswer( 'right' );
        };

        if ( x !== axes.x || y !== axes.y ) { axes.x = x ; axes.y = y ; lireDirection(); };

        if ( !jeu ) {
            if ( neuf( 0 ) && gameState.menuOuvert() ) gameState.jouer();
        } else {
            if ( neuf( 0 ) ) appuyerAction();
            if ( fini( 0 ) ) relacherAction();
            if ( neuf( 1 ) || neuf( 2 ) ) parler();
            if ( neuf( 11 ) || neuf( 4 ) ) cameraControl.recentrer();
            if ( neuf( 8 ) ) gameState.reglages();
            const courbe = ( v )=> Math.abs( v ) < 0.14 ? 0 : Math.sign( v ) * Math.pow( ( Math.abs( v ) - 0.14 ) / 0.86, 1.6 );
            const cx = courbe( g.axes[ 2 ] || 0 ), cy = courbe( g.axes[ 3 ] || 0 );
            if ( ( cx || cy ) && !dialogue() ) cameraControl.tourner( cx * 3.1 * delta, cy * 2.0 * delta );
        };

        for ( let i = 0 ; i < g.buttons.length ; i++ ) avant[ i ] = b( i );

    };

    //

    function update( delta ) {
        manette( delta );
        if ( params.isTouchScreen ) domParler.classList.toggle( 'vu', controler.peutParler() );
    };

    return {
        params,
        moveKeys,
        update,
        initJoystick,
        montrerTactile,
        capturer,
        liberer,
        toutLacher,
        blockPressAction
    };

};
