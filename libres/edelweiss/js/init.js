
function init() {

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera( 62, window.innerWidth / window.innerHeight, 0.05, 46 );

    // lumière du ciel ; le soleil est ajouté par CameraControl, qui le déplace avec le personnage
    ambientLight = new THREE.HemisphereLight( 0xdcebff, 0x8a7a5e, 0.66 );
    scene.add( ambientLight );

    renderer = new THREE.WebGLRenderer( { canvas: document.getElementById( 'world' ), antialias: true, powerPreference: 'high-performance' } );
    renderer.setSize( window.innerWidth, window.innerHeight );
    renderer.gammaOutput = true ;
    renderer.gammaFactor = 2.2 ;
    renderer.shadowMap.enabled = true ;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap ;

    clock = new THREE.Clock();

    var manager = new THREE.LoadingManager();

    gltfLoader = new THREE.GLTFLoader( manager );
    var dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath( 'libs/draco/' );
    gltfLoader.setDRACOLoader( dracoLoader );

    textureLoader = new THREE.TextureLoader();
    fileLoader = new THREE.FileLoader();

    decor = Decor();
    bruitages = Bruitages();
    assetManager = AssetManager();

    manager.onLoad = function() {

        manager.onLoad = function() {};

        socketIO = SocketIO();
        atlas = Atlas();
        input = Input();
        stamina = Stamina();
        interaction = Interaction();
        dynamicItems = DynamicItems();
        mapManager = MapManager();
        optimizer = Optimizer();
        gameState = GameState();
        soundMixer = SoundMixer();

        loop();

    };

    manager.onError = function( url ) { window.ppChargementRate( url ); };

};
