
/* État de la partie : chargement, menu, morts et retours, grottes, sauvegarde.
   Pixel Pause : réécrit. Une seule mort à la fois, retour au dernier sol sûr après une chute, et un fichier
   qui n'arrive pas ne laisse plus l'écran noir. */
function GameState() {

    const dom = ( id )=> document.getElementById( id );
    const domStartMenu = dom( 'start-menu' ), domStartButton = dom( 'start-button' ), domStartLoaded = dom( 'start-loaded' ),
        domTitleBackground = dom( 'title-background' ), domBlackScreen = dom( 'black-screen' ), domHud = dom( 'hud' ),
        domFleurs = dom( 'hud-fleurs' ), domReglages = dom( 'reglages' );

    // hold the sceneGraphs of the caves as well
    var sceneGraphs = { mountain: undefined };

    var params = {
        isGamePaused: true,
        isCrashing: false,
        isDying: false
    };

    var respawnPos = new THREE.Vector3();
    var gateTilePos = new THREE.Vector3();

    var chargementFini = false, menu = true, passage = false ;

    // GROTTES : de la montagne vers…, et toujours la montagne au retour
    const GROTTES = {'cave-0': 'cave-A', 'cave-1': 'cave-B', 'cave-2': 'cave-B', 'cave-3': 'cave-C', 'cave-4': 'cave-C', 'cave-5': 'cave-D', 'cave-6': 'cave-D', 'cave-7': 'cave-E', 'cave-8': 'cave-F', 'cave-9': 'cave-F', 'cave-10': 'cave-E', 'cave-11': 'dev-home'} ;

    //////////////////
    ///  CHARGEMENT
    //////////////////

    THREE.DefaultLoadingManager.onStart = THREE.DefaultLoadingManager.onProgress = function( url, faits, total ) {
        if ( !chargementFini ) domStartLoaded.style.width = Math.min( 95, faits / total * 100 ) + '%' ;
    };
    THREE.DefaultLoadingManager.onError = function( url ) { if ( menu ) window.ppChargementRate( url ); };

    function pretAJouer() {
        if ( chargementFini || !sceneGraphs.mountain || !mapManager.pret() ) return ;
        chargementFini = true ;
        domStartLoaded.style.width = '100%' ;
        domStartButton.classList.add( 'pp-pret' );
        domStartButton.disabled = false ;
    };

    fileLoader.load( DONNEES + 'mountain.json', function( file ) {

        sceneGraphs.mountain = parseJSON( file );
        atlas.init( sceneGraphs.mountain );

    } );

    dom( 'homepage-loading-icon' ).style.display = 'none' ;

    // un seul événement pour la souris et le doigt ( avant, le doigt lançait la partie deux fois )
    domStartButton.addEventListener( 'pointerdown', ( e )=> { if ( e.pointerType === 'touch' ) auDoigt = true ; } );
    domStartButton.addEventListener( 'click', ()=> jouer() );
    var auDoigt = false ;

    // appelé par la carte quand le point de départ est connu
    function premierPas() {
        controler.arreter();
        atlas.player.position.copy( respawnPos );
        cameraControl.resetCameraPos();
    };

    function jouer() {

        if ( !menu || !chargementFini ) return ;
        menu = false ;

        bruitages.demarrer();
        soundMixer.start();

        domStartMenu.style.display = 'none' ;
        domTitleBackground.style.display = 'none' ;
        domHud.hidden = false ;

        if ( auDoigt ) input.initJoystick();

        if ( window.ppNouvellePartie ) effacerSauvegarde();
        else reprendreSauvegarde();

        params.isGamePaused = false ;
        solSur = null ;
        afficherFleurs();
        input.capturer();

    };

    ////////////////////////
    ///   IMPORT JSON
    ////////////////////////

    var hashTable = {
        true: '$t',
        false: '$f',
        position: '$p',
        scale: '$b',
        type: '$k',
        points: '$v',
        isWall: '$w',
        isXAligned: '$i',
        'ground-basic': '$g',
        'ground-start': '$s',
        'wall-limit': '$l',
        'wall-easy': '$e',
        'wall-medium' : '$m',
        'wall-hard': '$h',
        'wall-fall': '$a',
        'wall-slip': '$c',
        'cube-inert': '$r',
        'cube-interactive': '$q',
        'cube-trigger': '$o'
    };

    function parseJSON( file ) {

        let data = lzjs.decompress( file );

        for ( let valeur of Object.keys( hashTable ) ) {
            const texte = hashTable[ valeur ].replace( /[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&' );
            data = data.replace( new RegExp( texte, 'g' ), valeur );
        };

        return JSON.parse( data );
    };

    ////////////////////////
    ///  MORT ET RETOUR
    ////////////////////////

    var solSur = null ;       // { carte, pos } : dernier endroit stable
    var dernierRetour = 0 ;

    function noterSolSur( pos ) {
        if ( params.isDying || passage ) return ;
        const carte = atlas.getSceneGraph();
        if ( !solSur || solSur.carte !== carte ) solSur = { carte, pos: pos.clone() };
        else solSur.pos.copy( pos );
    };

    function ecranNoir( oui ) {
        domBlackScreen.classList.toggle( 'show-black-screen', oui );
        domBlackScreen.classList.toggle( 'hide-black-screen', !oui );
    };

    // hasCrashed : écrasé au sol ( on laisse voir la chute ) ; sinon eau ou vide
    function die( hasCrashed ) {

        if ( params.isDying || params.isGamePaused ) return ;

        params.isDying = true ;
        params.isCrashing = !!hasCrashed ;
        soundMixer.animStart();
        if ( hasCrashed ) { cameraControl.secouer( 0.09 ); bruitages.jouer( 'reception', 1 ); };

        // deux chutes coup sur coup au même endroit : on revient au campement
        const pres = solSur && solSur.carte === atlas.getSceneGraph() && Date.now() - dernierRetour > 2500 ;
        setTimeout( ()=> {
            ecranNoir( true );
            setTimeout( ()=> { if ( pres ) replacer( solSur.pos ); else retourCampement(); }, 260 );
        }, hasCrashed ? 700 : 60 );

    };

    function retourCampement() {
        if ( atlas.getSceneGraph() != sceneGraphs.mountain ) {
            atlas.switchGraph( 'mountain', null, ()=> replacer( respawnPos ) );
        } else replacer( respawnPos );
    };

    function replacer( pos ) {

        controler.arreter();
        charaAnim.respawn();
        soundMixer.animEnd();
        atlas.player.position.copy( pos );
        cameraControl.resetCameraPos();
        dernierRetour = Date.now();
        params.isCrashing = params.isDying = false ;
        ecranNoir( false );

    };

    ////////////////////
    ///   GROTTES
    ////////////////////

    function switchMapGraph( gateName ) {

        if ( params.isGamePaused || params.isDying || passage ) return ;

        const graphName = atlas.getSceneGraph() == sceneGraphs.mountain ? GROTTES[ gateName ] : 'mountain' ;
        if ( !graphName ) return ;

        passage = params.isGamePaused = true ;
        soundMixer.animStart();
        ecranNoir( true );

        const attente = new Promise( ( r )=> setTimeout( r, 280 ) );
        const carte = sceneGraphs[ graphName ] ? Promise.resolve() : new Promise( ( ok, non )=> {
            fileLoader.load( DONNEES + graphName + '.json', ( f )=> { sceneGraphs[ graphName ] = parseJSON( f ); ok(); }, null, non );
        } );

        Promise.all( [ attente, carte ] ).then( ()=> atlas.switchGraph( graphName, gateName ) ).catch( ()=> rater() );

    };

    // la grotte n'a pas pu être chargée : on ressort devant l'entrée au lieu de rester dans le noir
    function rater() {
        passage = params.isGamePaused = false ;
        interaction.showMessage( 'La grotte ne se charge pas. <br> Vérifie ta connexion et réessaie.', 4000 );
        if ( solSur ) replacer( solSur.pos ); else retourCampement();
    };

    // appelé par la carte quand la nouvelle zone est prête
    function endPassGateAnim() {
        controler.arreter();
        solSur = null ;
        atlas.player.position.copy( gateTilePos );
        cameraControl.setYaw( 0 );
        cameraControl.resetCameraPos();
        soundMixer.animEnd();
        passage = params.isGamePaused = false ;
        ecranNoir( false );
    };

    ////////////////////
    ///  SAUVEGARDE
    ////////////////////

    const CLE_SAUVEGARDE = 'pp-edelweiss-sauvegarde' ;

    function lireSauvegarde() {
        try { return JSON.parse( localStorage.getItem( CLE_SAUVEGARDE ) ) || null ; } catch ( e ) { return null ; };
    };

    function ecrireSauvegarde( changes ) {
        const s = Object.assign( { respawn: null, bonus: [] }, lireSauvegarde(), changes );
        try { localStorage.setItem( CLE_SAUVEGARDE, JSON.stringify( s ) ); } catch ( e ) {}
    };

    function noterBonus( nom ) {
        const s = lireSauvegarde() || { bonus: [] }, b = s.bonus || [];
        if ( b.indexOf( nom ) < 0 ) b.push( nom );
        ecrireSauvegarde( { bonus: b } );
    };

    function reprendreSauvegarde() {
        const s = lireSauvegarde();
        if ( !s ) return false ;
        ( s.bonus || [] ).forEach( ( nom )=> { try { interaction.restoreBonus( nom ); } catch ( e ) { console.warn( e ); } } );
        if ( s.respawn !== null && s.respawn !== undefined && placerCampement( s.respawn ) ) premierPas();
        campement = s.respawn ;
        return true ;
    };

    function effacerSauvegarde() {
        try { localStorage.removeItem( CLE_SAUVEGARDE ); } catch ( e ) {}
    };

    var campement = null ;

    function placerCampement( id ) {
        for ( let etage of sceneGraphs.mountain.tilesGraph ) if ( etage ) for ( let t of etage ) if ( t.tag == 'respawn-' + id ) {
            respawnPos.copy( t.points[ 0 ] ).add( t.points[ 1 ] ).multiplyScalar( 0.5 );
            return true ;
        };
        return false ;
    };

    function setSavedPosition( id ) {
        placerCampement( id );
        campement = id ;
        ecrireSauvegarde( { respawn: id } );
    };

    // passer près d'un campeur suffit pour sauvegarder
    function passerCampement( id ) {
        if ( campement !== null && campement !== undefined && +campement === +id ) return ;
        setSavedPosition( id );
        bruitages.jouer( 'camp' );
        interaction.showMessage( 'Campement atteint <br> Partie sauvegardée' );
    };

    ////////////////////
    ///   AFFICHAGE
    ////////////////////

    function afficherFleurs() {
        const n = window.ppFleurs || 0 ;
        if ( domFleurs.textContent != n + ' / 7' ) {
            domFleurs.textContent = n + ' / 7' ;
            domFleurs.parentNode.classList.remove( 'gagne' );
            if ( n && !window.ppRestauration ) { void domFleurs.offsetWidth ; domFleurs.parentNode.classList.add( 'gagne' ); };
        };
    };

    // RÉGLAGES EN JEU
    function reglages( ouvrir ) {

        if ( menu || passage || params.isDying || interaction.isInDialogue() ) return ;
        const oui = ouvrir === undefined ? domReglages.hidden : ouvrir ;
        if ( oui === !domReglages.hidden ) return ;
        domReglages.hidden = !oui ;
        params.isGamePaused = oui ;
        input.toutLacher();
        if ( oui ) { input.liberer(); input.montrerTactile( false ); }
        else { input.montrerTactile( true ); input.capturer(); };

    };

    dom( 'hud-reglages' ).addEventListener( 'click', ()=> reglages( true ) );
    dom( 'reglages-fermer' ).addEventListener( 'click', ()=> reglages( false ) );
    dom( 'reglages-campement' ).addEventListener( 'click', ()=> {
        reglages( false );
        if ( params.isDying ) return ;
        params.isDying = true ;
        ecranNoir( true );
        setTimeout( retourCampement, 260 );
    } );

    const c = cameraControl.reglages, sens = dom( 'r-sens' ), inv = dom( 'r-inv' ), auto = dom( 'r-auto' ), son = dom( 'r-son' );
    sens.value = c.sensibilite ; inv.checked = c.inverser ; auto.checked = c.auto ; son.value = bruitages.getVolume();
    sens.addEventListener( 'input', ()=> cameraControl.regler( 'sensibilite', +sens.value ) );
    inv.addEventListener( 'change', ()=> cameraControl.regler( 'inverser', inv.checked ) );
    auto.addEventListener( 'change', ()=> cameraControl.regler( 'auto', auto.checked ) );
    son.addEventListener( 'input', ()=> { bruitages.setVolume( +son.value ); soundMixer.reglerVolume( +son.value ); } );

    // CHOIX DU PERSONNAGE ( menu et réglages )
    const choixPerso = [].slice.call( document.querySelectorAll( '[data-perso]' ) );
    function montrerChoix() {
        const id = assetManager.lireChoix().id ;
        choixPerso.forEach( ( b )=> {
            b.setAttribute( 'aria-pressed', b.dataset.perso == id );
            if ( b.dataset.perso != 'site' ) return ;
            b.hidden = !window.ppPerso ;
            const image = b.querySelector( 'img' ), src = window.ppPerso && window.ppPerso.portrait();
            if ( src && image.src !== src ) image.src = src ;
            image.hidden = !src ;
        } );
    };
    choixPerso.forEach( ( b )=> b.addEventListener( 'click', ()=> { assetManager.changerPerso( b.dataset.perso ); montrerChoix(); } ) );
    montrerChoix();

    //

    function update() {
        if ( !chargementFini ) pretAJouer();
    };

    return {
        die,
        params,
        sceneGraphs,
        switchMapGraph,
        respawnPos,
        gateTilePos,
        endPassGateAnim,
        rater,
        premierPas,
        noterSolSur,
        setSavedPosition,
        passerCampement,
        lireSauvegarde,
        noterBonus,
        afficherFleurs,
        reglages,
        jouer,
        menuOuvert: ()=> menu,
        update
    };

};
