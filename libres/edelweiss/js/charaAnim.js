
/* Pixel Pause : animation du personnage, réécrite.
   Chaque état donne un but ( quelle animation, à quel poids ) ; les poids glissent vers ce but et leur somme
   reste toujours à 1. Avant, des fondus croisés se marchaient dessus et le corps passait par la pose en croix. */
function CharaAnim( player ) {

    const actions = player.actions ;
    const group = player.charaGroup ;

    const ANIMS = {
        idleGround: 'idle', idleClimb: 'climbIdle', running: 'run', jumping: 'jumbRise', falling: 'fall',
        haulingDown: 'haulDown', haulingUp: 'haulUp', pullingUnder: 'pullUnder', slipping: 'slip',
        gliding: 'glide', chargingDash: 'chargeDash', switchingInward: 'switchDirection',
        switchingOutward: 'switchDirection', hittingGround: 'hitGround', dying: 'die', respawn: 'idle'
    };
    const UNE_FOIS = [ 'gliderDeploy', 'haulDown', 'haulUp', 'pullUnder', 'landOnWall', 'jumbRise', 'hitGround', 'die',
        'dashUp', 'dashDown', 'dashLeft', 'dashRight', 'dashDownLeft', 'dashDownRight' ];
    const VITESSES = { gliderAction: 1.5, haulDown: 2, haulUp: 1.35, pullUnder: 2 };
    // vitesse du fondu selon l'état où l'on arrive ( plus grand = plus sec )
    const FONDUS = { jumping: 26, dashing: 30, hittingGround: 24, haulingUp: 22, haulingDown: 22, dying: 30, climbing: 13, idleClimb: 12 };

    var currentState = 'idleGround', attente = null ;
    var poids = {}, buts = { idle: 1 };
    var glider = null ;
    var allure = 1, grimpe = 'climbUp' ;

    // à refaire quand on change de personnage
    function preparer() {

        glider = group.getObjectByName( 'glider' );
        if ( glider ) glider.visible = currentState == 'gliding' ;

        poids = {};
        for ( let n in actions ) {
            const a = actions[ n ];
            if ( UNE_FOIS.indexOf( n ) > -1 ) { a.clampWhenFinished = true ; a.loop = THREE.LoopOnce ; };
            a.setEffectiveTimeScale( VITESSES[ n ] || 1 );
            a.setEffectiveWeight( n == 'gliderAction' ? 1 : 0 );
            poids[ n ] = 0 ;
        };
        for ( let n in buts ) if ( actions[ n ] ) { poids[ n ] = buts[ n ]; actions[ n ].setEffectiveWeight( buts[ n ] ); };

    };

    preparer();

    function relancer( n ) { if ( actions[ n ] ) actions[ n ].reset(); };

    ///////////////////////
    ///  CHARGE DU BOND
    ///////////////////////

    var dashMaterial = new THREE.MeshBasicMaterial( { color: 0xffd65a, transparent: true, opacity: 0.9 } );
    var chargeGroup = new THREE.Group();
    chargeGroup.visible = false ;
    group.add( chargeGroup );

    const grain = new THREE.IcosahedronBufferGeometry( 0.013, 0 );
    for ( let i = 0 ; i < 20 ; i++ ) {
        const g = new THREE.Group(), m = new THREE.Mesh( grain, dashMaterial );
        m.position.set( Math.random() * 0.15 + 0.08, Math.random() * 0.5 + 0.05, 0 );
        g.rotation.y = Math.random() * Math.PI * 2 ;
        g.add( m ); chargeGroup.add( g );
    };

    var pointerContainer = new THREE.Group();
    pointerContainer.visible = false ;
    var pointer = new THREE.Mesh( new THREE.ConeBufferGeometry( 0.07, 0.2, 12 ), dashMaterial );
    pointer.rotation.x = -Math.PI / 2 ;
    pointerContainer.add( pointer );
    scene.add( pointerContainer );
    var pointerTarget = new THREE.Vector3();

    ////////////////
    ///  IMAGE
    ////////////////

    function update( delta ) {

        if ( currentState == 'hittingGround' && attente && ( !actions.hitGround || actions.hitGround.time > actions.hitGround._clip.duration * 0.6 ) ) {
            const e = attente ; attente = null ; appliquerEtat( e );
        };

        // course : la foulée suit la vitesse, et à petite allure le geste est moins ample
        if ( currentState == 'running' ) {
            buts = allure > 0.85 ? { run: 1 } : { run: 0.45 + allure * 0.62, idle: Math.max( 0, 0.55 - allure * 0.62 ) };
            if ( actions.run ) actions.run.setEffectiveTimeScale( 0.55 + allure * 0.62 );
        };

        const k = 1 - Math.exp( -delta * ( FONDUS[ currentState ] || 14 ) );
        let total = 0 ;
        for ( let n in poids ) {
            const but = buts[ n ] || 0 ;
            poids[ n ] += ( but - poids[ n ] ) * k ;
            if ( but === 0 && poids[ n ] < 0.004 ) poids[ n ] = 0 ;
            total += poids[ n ];
        };
        for ( let n in poids ) {
            if ( n == 'gliderAction' || n == 'gliderDeploy' ) continue ;
            actions[ n ].setEffectiveWeight( total > 0 ? poids[ n ] / total : 0 );
        };

        const charge = currentState == 'chargingDash' ;
        chargeGroup.visible = charge ;
        pointerContainer.visible = charge && input.moveKeys.length > 0 ;
        if ( charge ) {
            for ( let c of chargeGroup.children ) c.rotation.y += delta * 4 ;
            pointerTarget.copy( player.position ); pointerTarget.y += 0.35 ;
            pointerContainer.position.copy( pointerTarget ).addScaledVector( controler.dashVec, 0.45 );
            pointerContainer.lookAt( pointerTarget );
            pointer.scale.setScalar( Math.sin( performance.now() / 100 ) * 0.12 + 0.9 );
        };

    };

    //////////////
    ///  ÉTATS
    //////////////

    function setState( e ) {

        if ( currentState == 'dying' && e != 'respawn' ) return ;
        if ( e == currentState ) return ;

        // la réception au sol se joue avant de repartir, sauf si on saute ou si on court déjà
        if ( currentState == 'hittingGround' && ( e == 'idleGround' ) ) { attente = e ; return };

        attente = null ;
        appliquerEtat( e );

    };

    function appliquerEtat( e ) {

        if ( currentState == 'gliding' && glider ) glider.visible = false ;

        currentState = e ;

        if ( e == 'climbing' ) { buts = { [ grimpe ]: 1 }; return };
        if ( e == 'dashing' ) return ;

        const n = ANIMS[ e ] || 'idle' ;
        if ( e != 'running' && !( poids[ n ] > 0.3 && ( e == 'idleGround' || e == 'idleClimb' ) ) ) relancer( n );
        if ( e == 'gliding' ) {
            if ( actions.glide ) actions.glide.time = 0.5 ;
            if ( glider ) glider.visible = true ;
            relancer( 'gliderDeploy' );
        };
        buts = { [ n ]: 1 };

    };

    // direction vue depuis la paroi : 0 = haut, positif = vers la droite du personnage
    function angleParoi( face, dir ) {
        const cap = { up: Math.PI, down: 0, right: Math.PI / 2, left: -Math.PI / 2 }[ face ] || 0 ;
        return utils.toPiRange( cap - dir );
    };

    const HUIT = [ 'climbUp', 'climbRightUp', 'climbRight', 'climbRightDown', 'climbDown', 'climbLeftDown', 'climbLeft', 'climbLeftUp' ];
    const BONDS = [ 'dashUp', 'dashRight', 'dashRight', 'dashDownRight', 'dashDown', 'dashDownLeft', 'dashLeft', 'dashLeft' ];

    function climb( face, dir, vitesse ) {

        const i = ( Math.round( angleParoi( face, dir ) / ( Math.PI / 4 ) ) + 8 ) % 8 ;
        const n = HUIT[ i ];
        if ( n != grimpe && actions[ n ] && actions[ grimpe ] ) {
            // même phase de geste d'une direction à l'autre
            actions[ n ].time = ( actions[ grimpe ].time / actions[ grimpe ]._clip.duration ) * actions[ n ]._clip.duration ;
        };
        grimpe = n ;
        if ( actions[ n ] ) actions[ n ].setEffectiveTimeScale( ( 0.45 + vitesse ) * ( actions[ n ]._clip.duration > 1.2 ? 1.5 : 1 ) );
        if ( currentState == 'climbing' ) buts = { [ n ]: 1 }; else setState( 'climbing' );

    };

    function dash( face, dir ) {

        if ( currentState == 'dashing' || !face ) return ;
        const i = ( Math.round( angleParoi( face, dir ) / ( Math.PI / 4 ) ) + 8 ) % 8 ;
        setState( 'dashing' );
        relancer( BONDS[ i ] );
        buts = { [ BONDS[ i ] ]: 1 };

    };

    const etat = ( e )=> ()=> setState( e );

    //

    return {
        getAnimState: ()=> currentState,
        getGrimpe: ()=> grimpe,
        phase: ( n )=> actions[ n ] ? actions[ n ].time / actions[ n ]._clip.duration : 0,
        preparer,
        update,
        group,
        setCharaRot: ( a )=> { group.rotation.y = a ; },
        run: ( v )=> { allure = v === undefined ? 1 : v ; setState( 'running' ); },
        climb,
        dash,
        jump: ( encore )=> {
            if ( encore && currentState == 'jumping' ) relancer( 'jumbRise' );
            setState( 'jumping' );
        },
        idleClimb: etat( 'idleClimb' ),
        idleGround: etat( 'idleGround' ),
        glide: etat( 'gliding' ),
        chargeDash: etat( 'chargingDash' ),
        fall: etat( 'falling' ),
        slip: etat( 'slipping' ),
        haulDown: etat( 'haulingDown' ),
        haulUp: etat( 'haulingUp' ),
        switchOutward: etat( 'switchingOutward' ),
        switchInward: etat( 'switchingInward' ),
        pullUnder: etat( 'pullingUnder' ),
        hitGround: etat( 'hittingGround' ),
        die: etat( 'dying' ),
        respawn: etat( 'respawn' )
    };

};
