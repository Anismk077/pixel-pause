
/* adresse des fichiers du jeu : maps, décors et modèles sont rangés ici, plus sur le serveur de l'auteur */
const DONNEES = 'donnees/' ;

var scene, camera, input, atlas,
    controler, clock, charaAnim,
    gltfLoader, cameraControl, stamina, interaction,
    dynamicItems, textureLoader, fileLoader, mapManager,
    socketIO, optimizer, gameState, ambientLight,
    assetManager, soundMixer, bruitages, renderer, decor ;

var characterAnimations = {};

var utils = Utils();

// un fichier n'arrive pas : on le dit, au lieu de laisser une barre bloquée
window.ppChargementRate = function( url ) {
    console.warn( 'chargement raté', url );
    const b = document.getElementById( 'erreur-chargement' );
    if ( b ) b.hidden = false ;
};

window.addEventListener( 'load', ()=> { init(); } );

function ajuster() {
    if ( !renderer || !camera ) return ;
    const w = window.innerWidth, h = window.innerHeight ;
    if ( !w || !h ) return ;
    camera.aspect = w / h ;
    if ( cameraControl ) cameraControl.adaptFOV(); else camera.updateProjectionMatrix();
    renderer.setSize( w, h );
};
window.addEventListener( 'resize', ajuster );
