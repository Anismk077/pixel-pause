
function Atlas() {

	var sceneGraph ;

	const PLAYERHEIGHT = 0.62 ;
	const PLAYERWIDTH = 0.3 ;

	const CUBEWIDTH = 0.4 ;
	const INTERACTIVECUBERANGE = 0.82 ; // radius

    const CUBE_INTERSECTION_OFFSET = 0.001 ;

	var startPos = new THREE.Vector3();

	var planes = [];

	var cameraCollision = false ;

	// This is used in cube collision to know which
	// direction is the one with less collision
	var collisionSortArr = [ 'x', 'y', 'z' ];

	//

	var cubeCollision = {
		point: undefined,
		inRange: undefined,
		tag: undefined
	};

	var yCollision = {
		point: undefined,
		direction: undefined,
		maxX: undefined,
		minX: undefined,
		maxZ: undefined,
		minZ: undefined
	};

	var xCollision = {
		maxHeight: undefined,
		minHeight: undefined,
		maxX: undefined,
		minX: undefined,
		maxZ: undefined,
		minZ: undefined,
		xPoint: undefined,
		zPoint: undefined,
		majorWallType: undefined
	};

	//

	var tempTriVec1 = new THREE.Vector3();
	var tempTriVec2 = new THREE.Vector3();
	var tempRayCollision = new THREE.Vector3();
	
	var rayCollision = {
		// We only need two points, because it's not relevant
		// to know if there is more than two intersection points
		points: [
			new THREE.Vector3(),
			new THREE.Vector3()
		],
		closestTile: undefined
	};

	// used for wall collision
	var checkDirection ;
	var collidedWalls = [];
	var majorWall;
	var shiftedPlayerPos = new THREE.Vector3();
	var tileCenter = new THREE.Vector3();
	var wallDistance;

    //////////////////////
    ///     INIT
    //////////////////////

    function init( obj ) {

    	sceneGraph = obj ;

    	// initialise the map
		initHelpers( 'init' );

    };

    //
	
	function initHelpers( gateName ) {

		for ( let tilesGraphStage of sceneGraph.tilesGraph ) {

			if ( tilesGraphStage ) for ( let logicTile of tilesGraphStage ) {

				if ( logicTile.type == 'ground-start' &&
					 gameState.respawnPos.length() == 0 ) {

					startPos.set(
						(logicTile.points[0].x + logicTile.points[1].x) / 2,
						(logicTile.points[0].y + logicTile.points[1].y) / 2,
						(logicTile.points[0].z + logicTile.points[1].z) / 2
					);

					gameState.respawnPos.set(
						(logicTile.points[0].x + logicTile.points[1].x) / 2,
						(logicTile.points[0].y + logicTile.points[1].y) / 2,
						(logicTile.points[0].z + logicTile.points[1].z) / 2
					);

				};

				if ( logicTile.tag && logicTile.tag == 'exit-' + gateName ) {

					gameState.gateTilePos.set(
						(logicTile.points[0].x + logicTile.points[1].x) / 2,
						(logicTile.points[0].y + logicTile.points[1].y) / 2,
						(logicTile.points[0].z + logicTile.points[1].z) / 2
					);

				};

			};

		};

		for ( let cubesGraphStage of sceneGraph.cubesGraph ) {

			if ( cubesGraphStage ) for ( let logicCube of cubesGraphStage ) {

				dynamicItems.addCube( logicCube );

			};

		};

		// Can remove conditional later
		if ( sceneGraph.planes ) {

			for ( let importedPlane of sceneGraph.planes ) {

				var plane = new THREE.Plane(
					new THREE.Vector3(
						importedPlane.norm.x,
						0,
						importedPlane.norm.z
					),
					importedPlane.const
				);

				planes.push( plane );

			};

		};

		if ( gateName == 'init' ) gameState.premierPas();

	};

	//

	function deleteCubeFromGraph( logicCube ) {

		for ( let i of Object.keys( sceneGraph.cubesGraph ) ) {

			if ( sceneGraph.cubesGraph[i] ) {

				sceneGraph.cubesGraph[i].forEach( ( cube )=> {

					if ( cube == logicCube ) {

						sceneGraph.cubesGraph[i].splice(
							sceneGraph.cubesGraph[i].indexOf( cube ),
							1
						);

					};

				});

			};

		};

	};

	//////////////////
	// PLAYER LOGIC
	//////////////////

	var player = Player();

	controler = Controler( player );

	charaAnim = CharaAnim( player );

	cameraControl = CameraControl( player, camera );

	function Player() {

		let id = utils.randomString();

		let group = new THREE.Group();
		scene.add( group );

		let position = group.position ;

		group.position.copy( startPos );
	
		/// HELPER

			let box = new THREE.LineSegments( new THREE.EdgesGeometry(
				new THREE.BoxBufferGeometry(
					PLAYERWIDTH,
					PLAYERHEIGHT,
					PLAYERWIDTH
					) ),
				new THREE.LineBasicMaterial({
					transparent: true,
					opacity: 0.5
				})
			);
		
			group.add( box );
			box.position.y = PLAYERHEIGHT / 2 ;
			box.visible = false;

		/// CHARACTER

		let charaGroup = new THREE.Group();
		group.add( charaGroup );


			let arrow = new THREE.Mesh(
				new THREE.ConeBufferGeometry( 0.2, 0.4, 4, 1, true ),
				new THREE.MeshNormalMaterial({ wireframe: true })
			);

			charaGroup.add( arrow );
			arrow.rotation.x = Math.PI / 2 ;
			arrow.position.y = PLAYERHEIGHT / 2 ;
			arrow.visible = false;

		let { model, actions } = assetManager.createCharacter();
		charaGroup.add( model );

		return {
			id,
			actions,
			group,
			charaGroup,
			showHelpers: function() {
				box.visible = arrow.visible = true;
			},
			position
		};

	};

	/////////////////////////
	///    COLLISIONS
	/////////////////////////

	function collidePlayerCubes() {

		cubeCollision.point = undefined ;
		cubeCollision.inRange = undefined ;

		checkStage( Math.floor( player.position.y ) );
		checkStage( Math.floor( player.position.y ) + 1 );
		checkStage( Math.floor( player.position.y ) + 2 );
		checkStage( Math.floor( player.position.y ) + 3 );
		checkStage( Math.floor( player.position.y ) - 1 );
		checkStage( Math.floor( player.position.y ) - 2 );
		checkStage( Math.floor( player.position.y ) - 3 );
		checkInvisibleCubes();

		return cubeCollision

	};

	//

	function checkInvisibleCubes() {

		sceneGraph.cubesGraph.forEach( (stage)=> {

			if ( !stage ) return

			stage.forEach( (logicCube)=> {

				if ( logicCube.type == 'cube-trigger-invisible' ) {

					

					if ( cubeCollides( logicCube ) ) {

						soundMixer.setMusic( logicCube.tag );

					};

				};

			});

		});

	};

	//

	function checkStage( stage ) {

		if ( sceneGraph.cubesGraph[ stage ] ) {

			// loop through the group of tiles at the same height as the player
			sceneGraph.cubesGraph[ stage ].forEach( (logicCube, i)=> {


				///////////////////////////////
				///  INTERACTIVE CUBE RANGE
				///////////////////////////////

				if ( logicCube.type == 'cube-interactive' ) {
					
					if ( utils.distanceVecs( logicCube.position, player.position ) < INTERACTIVECUBERANGE ) {

						cubeCollision.inRange = true ;
						cubeCollision.tag = logicCube.tag ;

					};

				};

				/////////////////////////
				//	GENERAL COLLISION
				/////////////////////////

				// fleurs et bonus : on les ramasse en passant à côté, sans devoir marcher pile dessus
				if ( logicCube.type == 'cube-trigger' && /^bonus/.test( logicCube.tag ) &&
					 Math.abs( logicCube.position.y - player.position.y - 0.3 ) < 0.8 &&
					 Math.hypot( logicCube.position.x - player.position.x, logicCube.position.z - player.position.z ) < 0.62 ) {

					interaction.trigger( logicCube.tag );
					return

				};

				// check for X Z collision
				if ( cubeCollides( logicCube ) ) {

					if ( logicCube.type != 'cube-trigger' &&
						 logicCube.type != 'cube-trigger-invisible' &&
						 logicCube.type != 'cube-anchor' ) {

						///////////////////////////////////////////////////////
						// Set cubeCollision.point from the cube coordinates
						///////////////////////////////////////////

						cubeCollision.point = {};

						// X DIR
						if ( logicCube.position.x > player.position.x ) {
							cubeCollision.point.x = Math.min( player.position.x, logicCube.position.x - ( (CUBEWIDTH * logicCube.scale.x ) / 2 ) - (PLAYERWIDTH / 2) - CUBE_INTERSECTION_OFFSET );
						} else {
							cubeCollision.point.x = Math.max( player.position.x, logicCube.position.x + ( (CUBEWIDTH * logicCube.scale.x ) / 2 ) + (PLAYERWIDTH / 2) + CUBE_INTERSECTION_OFFSET );
						};

						// Z DIR
						if ( logicCube.position.z > player.position.z ) {
							cubeCollision.point.z = Math.min( player.position.z, logicCube.position.z - ( (CUBEWIDTH * logicCube.scale.z ) / 2 ) - (PLAYERWIDTH / 2) - CUBE_INTERSECTION_OFFSET );
						} else {
							cubeCollision.point.z = Math.max( player.position.z, logicCube.position.z + ( (CUBEWIDTH * logicCube.scale.z ) / 2 ) + (PLAYERWIDTH / 2) + CUBE_INTERSECTION_OFFSET );
						};

						// Y DIR
						if ( logicCube.position.y > player.position.y + ( PLAYERHEIGHT / 2 ) ) {
							cubeCollision.point.y = Math.min( player.position.y, logicCube.position.y - ( (CUBEWIDTH * logicCube.scale.y ) / 2 ) - PLAYERHEIGHT - CUBE_INTERSECTION_OFFSET );
						} else {
							cubeCollision.point.y = Math.max( player.position.y, logicCube.position.y + ( (CUBEWIDTH * logicCube.scale.y ) / 2 ) + CUBE_INTERSECTION_OFFSET );
						};


						/// All this mess is to get cubeCollision.point value which
						// is the closest from player.position values, then clamp
						// the other two to player.position values.

						collisionSortArr.sort( (a, b)=> {

							return Math.abs( cubeCollision.point[a] - player.position[a] ) -
								   Math.abs( cubeCollision.point[b] - player.position[b] )

						});

						cubeCollision.point[ collisionSortArr[1] ] = player.position[ collisionSortArr[1] ] ;
						cubeCollision.point[ collisionSortArr[2] ] = player.position[ collisionSortArr[2] ] ;

					} else if ( logicCube.type == 'cube-trigger' ) {

						interaction.trigger( logicCube.tag );

					};

				};

			});

		};

	};

	//

	function cubeCollides( logicCube ) {

		return !( logicCube.position.x - ( (CUBEWIDTH * logicCube.scale.x ) / 2) > ( player.position.x + ( PLAYERWIDTH / 2 ) ) ||
				  logicCube.position.z - ( (CUBEWIDTH * logicCube.scale.z ) / 2) > ( player.position.z + ( PLAYERWIDTH / 2 ) ) ||
				  logicCube.position.x + ( (CUBEWIDTH * logicCube.scale.x ) / 2) < ( player.position.x - ( PLAYERWIDTH / 2 ) ) ||
				  logicCube.position.z + ( (CUBEWIDTH * logicCube.scale.z ) / 2) < ( player.position.z - ( PLAYERWIDTH / 2 ) ) ||
				  logicCube.position.y - ( (CUBEWIDTH * logicCube.scale.y ) / 2) > ( player.position.y + PLAYERHEIGHT ) ||
				  logicCube.position.y + ( (CUBEWIDTH * logicCube.scale.y ) / 2) < player.position.y )

	};

	//

	function collidePlayerGrounds() {

		yCollision.point = undefined ;
		yCollision.direction = undefined ;
		yCollision.maxX = undefined ;
		yCollision.minX = undefined ;
		yCollision.maxZ = undefined ;
		yCollision.minZ = undefined ;

		// We check only the tiles at the same height as the player
		checkStage( Math.floor( player.position.y ) );
		checkStage( Math.floor( player.position.y ) + 1 );
		checkStage( Math.floor( player.position.y ) - 1 );


		function checkStage( stage ) {


			if ( sceneGraph.tilesGraph[ stage ] ) {


				// loop through the group of tiles at the same height as the player
				sceneGraph.tilesGraph[ stage ].forEach( (logicTile, i)=> {


					if ( !logicTile.isWall ) {


						// check for X Z collision
						if ( !( Math.min( logicTile.points[0].x, logicTile.points[1].x ) > ( player.position.x + ( PLAYERWIDTH / 2 ) - 0.12 ) ||
								Math.min( logicTile.points[0].z, logicTile.points[1].z ) > ( player.position.z + ( PLAYERWIDTH / 2 ) - 0.12 ) ||
								Math.max( logicTile.points[0].x, logicTile.points[1].x ) < ( player.position.x - ( PLAYERWIDTH / 2 ) + 0.12 ) ||
								Math.max( logicTile.points[0].z, logicTile.points[1].z ) < ( player.position.z - ( PLAYERWIDTH / 2 ) + 0.12 )  ) ) {


							// check for down collision
							if ( player.position.y <= logicTile.points[0].y &&
								 logicTile.points[0].y <= player.position.y + (PLAYERHEIGHT / 2) ) {

								// return the position of the player on the ground
								yCollision.point = logicTile.points[0].y ;
								yCollision.direction = 'down' ;

								computeMaxMin()
							};


							// check for up collision
							if ( player.position.y + PLAYERHEIGHT >= logicTile.points[0].y &&
								 player.position.y + (PLAYERHEIGHT / 2) <= logicTile.points[0].y ) {

								// return the position of the player after hitting the roof
								yCollision.point = logicTile.points[0].y - PLAYERHEIGHT ;
								yCollision.direction = 'up' ;

								computeMaxMin()
							};


							// Compute max and min values
							function computeMaxMin() {

								///////////
								//  X DIR
								///////////

								if ( typeof yCollision.maxX != 'undefined' ) {
									if ( yCollision.maxX < Math.max( logicTile.points[0].x, logicTile.points[1].x ) ) {
										yCollision.maxX = Math.max( logicTile.points[0].x, logicTile.points[1].x );
									};
								} else {
									yCollision.maxX = Math.max( logicTile.points[0].x, logicTile.points[1].x );
								};

								if ( typeof yCollision.minX != 'undefined' ) {
									if ( yCollision.minX > Math.min( logicTile.points[0].x, logicTile.points[1].x ) ) {
										yCollision.minX = Math.min( logicTile.points[0].x, logicTile.points[1].x );
									};
								} else {
									yCollision.minX = Math.min( logicTile.points[0].x, logicTile.points[1].x );
								};


								///////////
								//  Z DIR
								///////////

								if ( typeof yCollision.maxZ != 'undefined' ) {
									if ( yCollision.maxZ < Math.max( logicTile.points[0].z, logicTile.points[1].z ) ) {
										yCollision.maxZ = Math.max( logicTile.points[0].z, logicTile.points[1].z );
									};
								} else {
									yCollision.maxZ = Math.max( logicTile.points[0].z, logicTile.points[1].z );
								};

								if ( typeof yCollision.minZ != 'undefined' ) {
									if ( yCollision.minZ > Math.min( logicTile.points[0].z, logicTile.points[1].z ) ) {
										yCollision.minZ = Math.min( logicTile.points[0].z, logicTile.points[1].z );
									};
								} else {
									yCollision.minZ = Math.min( logicTile.points[0].z, logicTile.points[1].z );
								};

							};

						};

					};

				});
	
			};
			
		};

		return yCollision;
	};

	//

	function collidePlayerWalls( direction ) {

		xCollision.maxHeight = undefined ;
		xCollision.minHeight = undefined ;
		xCollision.maxX = undefined ;
		xCollision.minX = undefined ;
		xCollision.maxZ = undefined ;
		xCollision.minZ = undefined ;
		xCollision.xPoint = undefined ;
		xCollision.zPoint = undefined ;
		xCollision.majorWallType = undefined ;
		xCollision.direction = undefined ;

		collidedWalls = [];

		// We check only the tiles at the same height as the player
		checkStage( Math.floor( player.position.y ) );
		checkStage( Math.floor( player.position.y ) + 1 );
		checkStage( Math.floor( player.position.y ) - 1 );

		checkPlanes();

		if ( collidedWalls.length == 1 ) {

			// Set xCollision according to the only wall collided
			xCollision.majorWallType = collidedWalls[0].type ;

			// compute direction of the tile compared to player's position
			computeDirection( collidedWalls[0] );

		} else if ( collidedWalls.length > 1 ) {

			// compute shifted player position on shiftedPlayerPos
			shiftedPlayerPos.copy( player.position );
			shiftedPlayerPos.y += PLAYERHEIGHT / 2 ;

			// get the major wall collided
			majorWall = collidedWalls.reduce( (array, wall)=> {

				// compute tile's center on tileCenter
				tileCenter.x = (wall.points[0].x + wall.points[1].x) / 2 ;
				tileCenter.y = (wall.points[0].y + wall.points[1].y) / 2 ;
				tileCenter.z = (wall.points[0].z + wall.points[1].z) / 2 ;

				// get distance between shiftedPlayerPos and tileCenter
				wallDistance = shiftedPlayerPos.distanceTo( tileCenter );

				// if shortest distance, put this wall in accu
				if ( array[1] > wallDistance ) {

					array[0] = wall ;
					array[1] = wallDistance ;
				};
				
				return array ;

			}, [ undefined, 1000 /* var to compare distance */ ] )[0];

			xCollision.majorWallType = majorWall.type ;

			// compute direction of the tile compared to player's position
			computeDirection( majorWall );

		};

		return xCollision ;

		// This function check for collision with the scene's limit planes
		// Pixel Pause : on repousse toujours vers l'intérieur de la carte. Avant, selon la direction
		// du regard, on pouvait être envoyé de l'autre côté du monde.
		function checkPlanes() {

			for ( let plane of planes ) {

				const demi = PLAYERWIDTH / 2 ;

				if ( plane.normal.z != 0 ) {

					const limite = -plane.normal.z * plane.constant ;
					if ( plane.normal.z < 0 && player.position.z + demi > limite ) xCollision.zPoint = limite - demi ;
					if ( plane.normal.z > 0 && player.position.z - demi < limite ) xCollision.zPoint = limite + demi ;

				} else {

					const limite = -plane.normal.x * plane.constant ;
					if ( plane.normal.x < 0 && player.position.x + demi > limite ) xCollision.xPoint = limite - demi ;
					if ( plane.normal.x > 0 && player.position.x - demi < limite ) xCollision.xPoint = limite + demi ;

				};

			};

		};

		// Check for collistion with the player at one given stage
		function checkStage( stage ) {

			if ( sceneGraph.tilesGraph[ stage ] ) {

				// loop through the group of tiles at the same height as the player
				sceneGraph.tilesGraph[ stage ].forEach( (logicTile, i)=> {

					// Check that the tile is not a ground,
					// and check that the wall is at an interacting height with the player
					if ( logicTile.isWall && (
						 // Is bottom limit of player intersecting with tile ?
						 ( Math.min( logicTile.points[0].y, logicTile.points[1].y ) <= player.position.y + 0.1 && 
						   Math.max( logicTile.points[0].y, logicTile.points[1].y ) >= player.position.y + 0.1 )  ||
						 // Is top limit of player intersecting with tile ?
						 ( Math.min( logicTile.points[0].y, logicTile.points[1].y ) <= player.position.y + PLAYERHEIGHT - 0.1 && 
						   Math.max( logicTile.points[0].y, logicTile.points[1].y ) >= player.position.y + PLAYERHEIGHT - 0.1 ) ) ) {

						// Save the colliding tile into the array that is used to know
						// the major wall type, and compute the max and min wall limits
						// min and high limits are used for slipping, hauling.. etc..
						function recordCollision( direction ) {

							collidedWalls.push( logicTile );

							// Y DIR

							if ( typeof xCollision.maxHeight != 'undefined' ) {
								if ( xCollision.maxHeight < Math.max( logicTile.points[0].y, logicTile.points[1].y ) ) {
									xCollision.maxHeight = Math.max( logicTile.points[0].y, logicTile.points[1].y );
								};
							} else {
								xCollision.maxHeight = Math.max( logicTile.points[0].y, logicTile.points[1].y );
							};

							if ( typeof xCollision.minHeight != 'undefined' ) {
								if ( xCollision.minHeight > Math.min( logicTile.points[0].y, logicTile.points[1].y ) ) {
									xCollision.minHeight = Math.min( logicTile.points[0].y, logicTile.points[1].y );
								};
							} else {
								xCollision.minHeight = Math.min( logicTile.points[0].y, logicTile.points[1].y );
							};

							// X DIR

							if ( direction == 'x' ) {

								if ( typeof xCollision.maxX != 'undefined' ) {
									if ( xCollision.maxX < Math.max( logicTile.points[0].x, logicTile.points[1].x ) ) {
										xCollision.maxX = Math.max( logicTile.points[0].x, logicTile.points[1].x );
									};
								} else {
									xCollision.maxX = Math.max( logicTile.points[0].x, logicTile.points[1].x );
								};

								if ( typeof xCollision.minX != 'undefined' ) {
									if ( xCollision.minX > Math.min( logicTile.points[0].x, logicTile.points[1].x ) ) {
										xCollision.minX = Math.min( logicTile.points[0].x, logicTile.points[1].x );
									};
								} else {
									xCollision.minX = Math.min( logicTile.points[0].x, logicTile.points[1].x );
								};

							};

							// Z DIR

							if ( direction == 'z' ) {

								if ( typeof xCollision.maxZ != 'undefined' ) {
									if ( xCollision.maxZ < Math.max( logicTile.points[0].z, logicTile.points[1].z ) ) {
										xCollision.maxZ = Math.max( logicTile.points[0].z, logicTile.points[1].z );
									};
								} else {
									xCollision.maxZ = Math.max( logicTile.points[0].z, logicTile.points[1].z );
								};

								if ( typeof xCollision.minZ != 'undefined' ) {
									if ( xCollision.minZ > Math.min( logicTile.points[0].z, logicTile.points[1].z ) ) {
										xCollision.minZ = Math.min( logicTile.points[0].z, logicTile.points[1].z );
									};
								} else {
									xCollision.minZ = Math.min( logicTile.points[0].z, logicTile.points[1].z );
								};

							};

						};

						// Check if any X Z collision

						if ( logicTile.isXAligned &&
							 !( Math.min( logicTile.points[0].x, logicTile.points[1].x ) > ( player.position.x + ( PLAYERWIDTH / 2 ) - 0.05 ) ||
							 Math.max( logicTile.points[0].x, logicTile.points[1].x ) < ( player.position.x - ( PLAYERWIDTH / 2 ) + 0.05 ) ||
							 logicTile.points[0].z < ( player.position.z - ( PLAYERWIDTH / 2 ) ) ||
							 logicTile.points[0].z > ( player.position.z + ( PLAYERWIDTH / 2 ) ) ) ) {

							if ( logicTile.points[0].z > player.position.z ) {

								xCollision.zPoint = logicTile.points[0].z - (PLAYERWIDTH / 2) ;

							} else {

								xCollision.zPoint = logicTile.points[0].z + (PLAYERWIDTH / 2) ;

							};

							recordCollision( 'x' );

						} else if ( !logicTile.isXAligned &&
									 !( Math.min( logicTile.points[0].z, logicTile.points[1].z ) > ( player.position.z + ( PLAYERWIDTH / 2 ) - 0.05 ) ||
									 Math.max( logicTile.points[0].z, logicTile.points[1].z ) < ( player.position.z - ( PLAYERWIDTH / 2 ) + 0.05 ) ||
									 logicTile.points[0].x < ( player.position.x - ( PLAYERWIDTH / 2 ) ) ||
									 logicTile.points[0].x > ( player.position.x + ( PLAYERWIDTH / 2 ) ) ) ) {

							if ( logicTile.points[0].x > player.position.x ) {

								xCollision.xPoint = logicTile.points[0].x - (PLAYERWIDTH / 2) ;

							} else {

								xCollision.xPoint = logicTile.points[0].x + (PLAYERWIDTH / 2) ;

							};

							recordCollision( 'z' );

						};

					};

				});

			};

		};

		//

		function computeDirection( logicTile ) {

			if ( logicTile.isXAligned ) {

				xCollision.direction = logicTile.points[0].z > player.position.z ? 'down' : 'up' ;

			} else {

				xCollision.direction = logicTile.points[0].x > player.position.x ? 'right' : 'left' ;

			};

		};

	};

	//

	/* Pixel Pause : distance libre le long d'un rayon. Toutes les tuiles font 1 × 1 et suivent la grille,
	   donc on avance de case en case au lieu de tester chaque tuile : assez rapide pour cinq rayons par image. */
	var grilles = new WeakMap();

	function grille() {

		let g = grilles.get( sceneGraph );
		if ( g ) return g ;

		g = new Set();
		for ( let stage of sceneGraph.tilesGraph ) if ( stage ) for ( let t of stage ) {
			if ( t.type == 'wall-limit' ) continue ; // murs invisibles
			const a = t.points[ 0 ], b = t.points[ 1 ],
				x = Math.min( a.x, b.x ), y = Math.min( a.y, b.y ), z = Math.min( a.z, b.z );
			g.add( ( t.isWall ? ( t.isXAligned ? 'z' : 'x' ) : 'y' ) + x + ',' + y + ',' + z );
		};
		grilles.set( sceneGraph, g );
		return g ;

	};

	const AXES = [ 'x', 'y', 'z' ];

	function rayonLibre( o, d, max ) {

		const g = grille(), c = {}, pas = {}, t = {}, dt = {};

		for ( let a of AXES ) {
			c[ a ] = Math.floor( o[ a ] );
			pas[ a ] = d[ a ] > 0 ? 1 : -1 ;
			dt[ a ] = Math.abs( d[ a ] ) < 1e-9 ? Infinity : Math.abs( 1 / d[ a ] );
			t[ a ] = dt[ a ] === Infinity ? Infinity : ( d[ a ] > 0 ? c[ a ] + 1 - o[ a ] : o[ a ] - c[ a ] ) * dt[ a ];
		};

		for ( let n = 0 ; n < 40 ; n++ ) {
			const a = t.x < t.y ? ( t.x < t.z ? 'x' : 'z' ) : ( t.y < t.z ? 'y' : 'z' );
			if ( t[ a ] >= max ) return max ;
			const q = { x: c.x, y: c.y, z: c.z };
			if ( pas[ a ] > 0 ) q[ a ] += 1 ;
			if ( g.has( a + q.x + ',' + q.y + ',' + q.z ) ) return t[ a ];
			c[ a ] += pas[ a ];
			t[ a ] += dt[ a ];
		};

		return max ;

	};

	//

	function switchGraph( graphName, gateName, respawn ) {

		const avant = sceneGraph ;

		return mapManager.switchMap( graphName ).then( ()=> {

			sceneGraph = gameState.sceneGraphs[ graphName ];
			assetManager.updateGraph( graphName );
			soundMixer.switchGraph( graphName );
			planes = [];
			initHelpers( gateName );

			if ( respawn ) respawn(); else gameState.endPassGateAnim();

		} ).catch( ( e )=> {

			console.warn( e );
			sceneGraph = avant ;
			gameState.rater();

		} );

	};

	//

	function getSceneGraph() {
		return sceneGraph ;
	};

	//

	var api = {
		getSceneGraph,
		collidePlayerGrounds,
		collidePlayerWalls,
		collidePlayerCubes,
		rayonLibre,
		PLAYERHEIGHT,
		PLAYERWIDTH,
		player,
		startPos,
		switchGraph,
		init
	};

	return api ;

};
