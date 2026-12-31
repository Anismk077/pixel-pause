
/* Pixel Pause : endurance continue.
   - la jauge descend et remonte en douceur, à la même vitesse sur tous les écrans ;
   - au sol elle se recharge toute seule, sans à-coup ;
   - à zéro on ne reste plus figé : on glisse doucement le long de la paroi jusqu'à retrouver un appui.
   La roue près du personnage n'apparaît que quand on en a besoin. */
function Stamina() {

    const domBar = document.getElementById( 'stamina-bar' );
    const domRoue = document.getElementById( 'roue-endurance' );
    const ctx = domRoue ? domRoue.getContext( '2d' ) : null;

    const DEPART = 2 ; // max 9
    const RECHARGE = 1.15 ;     // part de la jauge rendue par seconde, au sol
    const DELAI = 0.12 ;        // temps au sol avant la recharge
    const SEUIL_REPRISE = 0.3 ; // part à retrouver pour ne plus être épuisé

    var params = {
        stamina: DEPART,
        maxStamina: DEPART,
        playerKnowsStamina: false,
        epuise: false
    };

    var auSol = 0, affichee = DEPART, trace = DEPART, visible = 0, plein = 0, eclat = 0 ;
    var sections = [], jauges = [];

    function construire() {
        domBar.innerHTML = '';
        sections = []; jauges = [];
        for ( let i = 0 ; i < params.maxStamina ; i++ ) {
            const s = document.createElement( 'DIV' ), g = document.createElement( 'DIV' );
            s.className = 'stamina-section'; g.className = 'stamina-gauge';
            s.appendChild( g ); domBar.appendChild( s );
            sections.push( s ); jauges.push( g );
        };
    };

    construire();

    function incrementMaxStamina() {

        params.maxStamina += 1 ;
        params.stamina = params.maxStamina ;
        params.epuise = false ;
        construire();
        eclat = 1 ;
        if ( clock.elapsedTime > 5 ) sections[ sections.length - 1 ].classList.add( 'nouvelle' );

    };

    // appelé par le controleur à chaque dépense
    function reduceStamina( cout ) {

        params.stamina = Math.max( 0, params.stamina - cout );
        auSol = 0 ;

        if ( params.stamina === 0 && !params.epuise ) {

            params.epuise = true ;

            if ( !params.playerKnowsStamina ) {
                params.playerKnowsStamina = true ;
                interaction.showMessage( "Plus d'endurance ! <br> Pose-toi au sol pour souffler" );
            };

        };

    };

    // appelé tant que le personnage est debout sur un sol ( delta en secondes )
    function recuperer( delta ) {

        auSol += delta ;
        if ( auSol < DELAI || params.stamina >= params.maxStamina ) return ;

        params.stamina = Math.min( params.maxStamina, params.stamina + params.maxStamina * RECHARGE * delta );
        if ( params.stamina > params.maxStamina * SEUIL_REPRISE ) params.epuise = false ;

    };

    function resetStamina() {
        params.stamina = params.maxStamina ;
        params.epuise = false ;
    };

    //////////////////
    ///  AFFICHAGE
    //////////////////

    var pos = new THREE.Vector3();

    function update( delta ) {

        delta = Math.min( delta || 0, 0.1 );

        affichee += ( params.stamina - affichee ) * ( 1 - Math.exp( -delta * 18 ) );
        trace = Math.max( affichee, trace - delta * params.maxStamina * 0.55 );
        eclat = Math.max( 0, eclat - delta * 0.7 );

        const part = params.stamina / params.maxStamina ;
        const niveau = params.epuise || part < 0.16 ? 2 : part < 0.36 ? 1 : 0 ;

        jauges.forEach( ( g, i )=> {
            g.style.transform = 'scaleX(' + Math.max( 0, Math.min( 1, affichee - i ) ).toFixed( 3 ) + ')' ;
        } );
        domBar.dataset.niveau = niveau ;

        if ( !ctx || typeof atlas === 'undefined' || !atlas || !atlas.player ) return ;

        // la roue s'efface une demi-seconde après avoir fait le plein
        plein = part > 0.995 && affichee / params.maxStamina > 0.985 ? plein + delta : 0 ;
        const voulu = ( plein > 0.5 && eclat === 0 ) || gameState.params.isGamePaused || gameState.params.isDying || interaction.isInDialogue() ? 0 : 1 ;
        visible += ( voulu - visible ) * ( 1 - Math.exp( -delta * 9 ) );
        domRoue.style.opacity = visible.toFixed( 3 );
        if ( visible < 0.02 ) return ;

        // à droite du personnage, quelle que soit la caméra
        pos.copy( atlas.player.position ); pos.y += 0.5 ; pos.project( camera );
        const W = domRoue.parentNode.clientWidth || window.innerWidth, H = window.innerHeight ;
        const x = ( pos.x * 0.5 + 0.5 ) * W + Math.min( 90, H * 0.09 ), y = ( -pos.y * 0.5 + 0.5 ) * H - 12 ;
        domRoue.style.transform = 'translate(' + ( x - 32 ).toFixed( 1 ) + 'px,' + ( y - 32 ).toFixed( 1 ) + 'px)' ;

        dessiner( niveau );

    };

    function dessiner( niveau ) {

        const N = params.maxStamina, r = 23, c = 64, T = Math.PI * 2, a0 = -Math.PI / 2 ;
        const jeu = N > 1 ? 0.09 : 0 ;
        ctx.setTransform( 2, 0, 0, 2, 0, 0 );
        ctx.clearRect( 0, 0, 64, 64 );
        ctx.lineCap = 'butt' ;
        const arc = ( de, a, coul, l )=> {
            for ( let i = Math.floor( de ) ; i < Math.ceil( a ) ; i++ ) {
                const u = Math.max( de, i ), v = Math.min( a, i + 1 );
                if ( v - u < 0.004 ) continue ;
                const p = T / N, s = a0 + i * p + jeu / 2, q = p - jeu ;
                ctx.beginPath(); ctx.strokeStyle = coul ; ctx.lineWidth = l ;
                ctx.arc( c / 2, c / 2, r, s + q * ( u - i ), s + q * ( v - i ) );
                ctx.stroke();
            };
        };
        const bat = niveau === 2 ? 0.55 + 0.45 * Math.sin( performance.now() / 85 ) : 1 ;
        arc( 0, N, 'rgba(20,18,16,.62)', 10 );
        arc( 0, trace, 'rgba(255,255,255,.75)', 6 );
        arc( 0, affichee, niveau === 2 ? 'rgba(226,54,27,' + bat.toFixed( 2 ) + ')' : niveau === 1 ? '#f0a02a' : '#8fd94a', 6 );
        if ( eclat > 0 ) arc( 0, N, 'rgba(255,255,255,' + ( eclat * 0.8 ).toFixed( 2 ) + ')', 6 );

    };

    return {
        params,
        reduceStamina,
        recuperer,
        resetStamina,
        incrementMaxStamina,
        update
    };

};
