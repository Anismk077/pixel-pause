
/* Pixel Pause : qualité adaptée à la machine. On baisse la finesse d'image par petites touches, puis les ombres
   en dernier recours. On remonte rarement et une seule fois par palier, pour que l'image ne change pas sans arrêt. */
function Optimizer() {

    const NIVEAUX = [
        { finesse: 2,    ombres: true,  loin: 46 },
        { finesse: 1.5,  ombres: true,  loin: 42 },
        { finesse: 1,    ombres: true,  loin: 36 },
        { finesse: 0.85, ombres: true,  loin: 30 },
        { finesse: 0.75, ombres: false, loin: 26 },
        { finesse: 0.6,  ombres: false, loin: 22 }
    ];
    const MAX = Math.min( window.devicePixelRatio || 1, 2 );

    const doigt = window.matchMedia && matchMedia( '(pointer:coarse)' ).matches ;
    var params = { level: MAX > 1.5 && !doigt ? 0 : MAX > 1 ? 1 : 2 };
    var plancher = params.level ; // meilleur niveau permis ; monte après un échec
    var somme = 0, nb = 0, duree = 0, bons = 0, attente = 1.5 ;

    function appliquer() {

        const n = NIVEAUX[ params.level ];
        renderer.setPixelRatio( Math.min( n.finesse, MAX * Math.min( 1, n.finesse ) ) );
        cameraControl.directionalLight.castShadow = n.ombres ;
        decor.regler( params.level < 4 );
        camera.far = n.loin ;
        camera.updateProjectionMatrix();

    };

    appliquer();

    function update( delta ) {

        if ( attente > 0 ) { attente -= delta ; return };

        somme += delta ; nb++ ; duree += delta ;
        if ( duree < 1.6 ) return ;

        const moyenne = somme / nb ;
        somme = nb = duree = 0 ;

        if ( moyenne > 1 / 42 && params.level < NIVEAUX.length - 1 ) {

            // plusieurs paliers d'un coup si c'est vraiment lent
            params.level = Math.min( NIVEAUX.length - 1, params.level + ( moyenne > 1 / 22 ? 2 : 1 ) );
            plancher = Math.max( plancher, params.level - ( bons < 0 ? 0 : 1 ) );
            bons = 0 ;
            attente = 1 ;
            appliquer();

        } else if ( moyenne < 1 / 56 && params.level > plancher ) {

            if ( ++bons >= 6 ) { bons = -1 ; params.level -= 1 ; attente = 1 ; appliquer(); };

        };

    };

    return { params, update, appliquer };

};
