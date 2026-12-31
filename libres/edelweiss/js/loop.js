
/* Pixel Pause : boucle du jeu. La physique avance par petits pas d'au plus 1/120 s, quel que soit l'écran
   (60, 120 ou 240 Hz). Une longue absence ne provoque plus de saut énorme au retour. */
var loopCount = 0 ;
var clockDelta = 0 ;

function loop() {

    requestAnimationFrame( loop );

    loopCount += 1 ;
    clockDelta = Math.min( clock.getDelta(), 0.1 );

    input.update( clockDelta );

    const pret = controler && cameraControl && atlas.getSceneGraph();

    if ( pret ) {

        const pas = Math.max( 1, Math.ceil( clockDelta * 120 - 0.01 ) );
        for ( let i = 0 ; i < pas ; i++ ) controler.update( clockDelta / pas );

    };

    for ( let key in characterAnimations ) characterAnimations[ key ].update( clockDelta );
    charaAnim.update( clockDelta );
    assetManager.update( clockDelta );
    dynamicItems.update( clockDelta );
    decor.update( clockDelta );
    mapManager.update( loopCount % 10 == 0, clockDelta );
    gameState.update( loopCount % 15 == 0 );

    if ( pret ) cameraControl.update( clockDelta );
    stamina.update( clockDelta );

    if ( !gameState.params.isGamePaused ) {

        optimizer.update( clockDelta );
        soundMixer.update( loopCount % 15 == 0, clockDelta );
        bruitages.update( clockDelta );

    };

    renderer.render( scene, camera );

};
