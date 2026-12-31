
function MapManager() {

	const CHUNK_SIZE = 12 ;
	const LAST_CHUNK_ID = 13 ;

	// LIGHTS

	const LIGHT_BASE_INTENS = 0.66;
	const LIGHT_CAVE_INTENS = 0.5;

	const POINT_LIGHT_INTENS = 1.1;
	const POINT_LIGHT_LENGTH = 10;

	// FOG

	const FOG = new THREE.FogExp2( new THREE.Color( 0xd2d2c8 ).convertSRGBToLinear().getHex(), 0.034 );

	scene.fog = FOG;

	// CUBEMAP

    var path = DONNEES + 'skybox/';
    var format = '.jpg';
    var urls = [
        path + 'px' + format, path + 'nx' + format,
        path + 'py' + format, path + 'ny' + format,
        path + 'pz' + format, path + 'nz' + format
    ];

    var reflectionCube = new THREE.CubeTextureLoader().load( urls );
    reflectionCube.format = THREE.RGBFormat;
    reflectionCube.encoding = THREE.sRGBEncoding;

    var caveBackground = new THREE.Color( 0x251e16 );
    var caveBackgroundGrey = new THREE.Color( 0x171614 );

    scene.background = reflectionCube;

    //

	// Object that will contain a positive boolean on the index
	// corresponding to the ID of the loaded mountain map chunks,
	// and the name of the loaded caves (cave-A...)
	var record = {};

	// Can be "mountain", or "cave-A" (B,C,D,E,F,G)
	var params = {
		currentMap: "mountain"
	};

	/*
	Creation of groups that will contain the different maps.
	All these groups will be added to the scene, and
	hided/showed later on.
	*/

	var maps = {};
	addMapGroup( 'cave-A' );
	addMapGroup( 'cave-B' );
	addMapGroup( 'cave-C' );
	addMapGroup( 'cave-D' );
	addMapGroup( 'cave-E' );
	addMapGroup( 'cave-F' );
	addMapGroup( 'cave-G' );
	addMapGroup( 'dev-home' );
	addMapGroup( 'mountain' );
	maps.mountain.visible = true ;

	function addMapGroup( groupName ) {

		maps[ groupName ] = new THREE.Group();
		maps[ groupName ].visible = false;
		scene.add( maps[ groupName ] );

	};

	/*
	Only run if the player is in the main map (mountain).
	It loads new chunks of map to the scene along the path
	of the player, to save loading time at startup.
	*/
	function update( mustFindMap ) {

		if ( mustFindMap &&
			 params.currentMap == 'mountain' &&
			 atlas &&
			 atlas.player ) {

			// Get current map chunk ID from player's z pos
			let z = Math.floor( -atlas.player.position.z / CHUNK_SIZE ) ;
			if ( z < 0 ) z = 0 ;

			// Pixel Pause : aussi derrière soi, maintenant que la caméra se retourne
			// ( après une partie reprise en hauteur, le décor derrière était vide )
			for ( let k of [ 0, 1, -1, 2, -2, 3 ] ) if ( z + k >= 0 ) requestChunk( z + k );

			for ( let id in morceaux ) morceaux[ id ].visible = Math.abs( id - z ) <= 4 ;


			function requestChunk( z ) {

				if ( z <= LAST_CHUNK_ID && !record[ z ] ) {

					record[ z ] = true ;

					// Load the map chunk
					loadMap( z );

				};

			};

		};

	};

	//

	var morceaux = {};

	// la mer continue jusqu'à la brume ; elle s'arrêtait net à quelques pas du village
	var mer = null ;

	function ajouterMer() {
		const g = new THREE.PlaneBufferGeometry( 120, 120 );
		for ( let i = 0 ; i < 4 ; i++ ) g.attributes.uv.setXY( i, 0.15, 0.57 );
		g.rotateX( -Math.PI / 2 );
		mer = new THREE.Mesh( g, decor.mer( decor.matiere().map ) );
		mer.position.set( 3, 0.43, -10 );
		mer.receiveShadow = true ;
		maps.mountain.add( mer );
	};

	function lisser( t ) { if ( t ) t.anisotropy = 4 ; return t ; };

	function loadMap( mapName, resolve, rejeter ) {

		// la carte de destination est notée maintenant : le joueur peut changer de carte pendant le chargement
		const destination = typeof mapName == 'number' ? 'mountain' : mapName ;

		gltfLoader.load( `${ DONNEES }map/${ mapName }.glb`, (glb)=> {

			// console.log( '///// MAP LOADED : ' + mapName );

			glb.scene.traverse( (child)=> {

				if ( child.material ) {

					child.material = decor.matiere( lisser( child.material.map ) );

					child.castShadow = true ;
					child.receiveShadow = true ;

				};

			});
			
			if ( destination == 'mountain' ) { morceaux[ mapName ] = glb.scene ; glb.scene.matrixAutoUpdate = false ; };
			maps[ destination ].add( glb.scene );
			if ( destination == 'mountain' && !mer ) ajouterMer();
			record[ mapName ] = true;

			if ( resolve ) resolve();

		}, null, (err)=> {

			console.error( `Impossible to load file ${ mapName }.glb` );

			record[ mapName ] = false ; // on réessaiera
			if ( rejeter ) rejeter( err );

		});

	};

	// Pixel Pause : on charge d'abord, on change ensuite ; un échec laisse la carte actuelle en place
	function switchMap( nom ) {

		if ( !maps[ nom ] ) addMapGroup( nom );

		const pret = nom == 'mountain' || record[ nom ] ? Promise.resolve() :
			new Promise( ( ok, non )=> loadMap( nom, ok, non ) );

		return pret.then( ()=> {

			const montagne = nom == 'mountain' ;

			maps[ params.currentMap ].visible = false ;
			maps[ nom ].visible = true ;
			params.currentMap = nom ;

			decor.dehors( montagne );
			scene.fog = montagne ? FOG : null ;
			scene.background = montagne ? reflectionCube : nom == 'cave-F' ? caveBackgroundGrey : caveBackground ;
			ambientLight.intensity = montagne || nom == 'dev-home' ? LIGHT_BASE_INTENS : LIGHT_CAVE_INTENS ;

			removeCaveLights();
			if ( montagne ) cameraControl.showLight();
			else { cameraControl.hideLight(); createCaveLights( nom ); };

		} );

	};

	//

	var caveLights = [];

	function createCaveLights( graphName ) {

		var graph = gameState.sceneGraphs[ graphName ].cubesGraph;

		for (let i = 0 ; i < graph.length ; i++ ) {

			if ( !graph[ i ] ) continue ;

			graph[ i ].forEach( ( cube )=> {

				if ( cube.tag && cube.tag.match( /cave-/ ) ) {

					var pos = cube.position ;

					var light = new THREE.PointLight(
						0xffffff,
						POINT_LIGHT_INTENS,
						POINT_LIGHT_LENGTH
					);

					light.position.set( pos.x, pos.y, pos.z );
					scene.add( light );
					caveLights.push( light );

				};

			});

		};

	};

	//

	function removeCaveLights() {

		caveLights.forEach( ( light )=> {

			scene.remove( light );

		});

		caveLights = [];

	};

	//

	return {
		update,
		// le décor autour du départ est là : on peut jouer
		pret: ()=> !!( morceaux[ 0 ] && morceaux[ 1 ] ),
		switchMap,
		params
	};

};
