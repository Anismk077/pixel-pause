
/* Pixel Pause : caméra à la 3e personne, réécrite.
   - elle tourne librement autour du personnage : souris, doigt, stick droit ;
   - quand on n'y touche pas, elle se replace doucement derrière lui, et face à la paroi quand il grimpe ;
   - si un mur passe devant, elle s'avance au lieu de sauter d'un côté à l'autre. */
function CameraControl( player, camera ) {

	const CAMERA_WIDTH = 0.29 ;
	const DIST = 2.75, DIST_MIN = 1.5, DIST_MAX = 5 ;
	const PENTE = 0.36, PENTE_MIN = -0.55, PENTE_MAX = 1.25 ;
	const ATTENTE = 1.4 ; // secondes sans toucher la caméra avant qu'elle reprenne la main

	var vue = { yaw: 0, pitch: PENTE, dist: DIST },
		voulu = { yaw: 0, pitch: PENTE, dist: DIST };
	var recul = DIST ;        // distance réelle, après collision
	var repos = 10 ;          // temps depuis le dernier geste du joueur
	var recentrage = false ;

	var reglages = { sensibilite: 1, inverser: false, auto: true };
	try { Object.assign( reglages, JSON.parse( localStorage.getItem( 'pp-edelweiss-camera' ) ) || {} ); } catch ( e ) {}
	function regler( cle, v ) {
		reglages[ cle ] = v ;
		try { localStorage.setItem( 'pp-edelweiss-camera', JSON.stringify( reglages ) ); } catch ( e ) {}
	};

	function borner() {
		voulu.pitch = Math.max( PENTE_MIN, Math.min( PENTE_MAX, voulu.pitch ) );
		voulu.dist = Math.max( DIST_MIN, Math.min( DIST_MAX, voulu.dist ) );
	};

	// dx et dy en radians
	function tourner( dx, dy ) {
		if ( !dx && !dy ) return ;
		const s = reglages.sensibilite ;
		voulu.yaw += dx * s ;
		voulu.pitch += ( reglages.inverser ? -dy : dy ) * s ;
		controler.decalerCamera( dx * s ); // un virage du joueur entraîne aussi la marche
		recentrage = false ;
		repos = 0 ;
		borner();
	};

	function zoomer( k ) { voulu.dist *= k ; borner(); };

	function recentrer() { recentrage = true ; voulu.pitch = PENTE ; voulu.dist = DIST ; };

	/////////////
	///  LIGHT
	/////////////

	const SOLEIL = new THREE.Vector3( 9, 17, 10 );
	var directionalLight = new THREE.DirectionalLight( 0xffeccc, 1.18 );
	directionalLight.castShadow = true ;
	const omb = directionalLight.shadow ;
	omb.camera.left = omb.camera.bottom = -8.5 ;
	omb.camera.right = omb.camera.top = 8.5 ;
	omb.camera.near = 1 ;
	omb.camera.far = 45 ;
	omb.mapSize.set( 2048, 2048 );
	omb.bias = -0.0008 ;
	omb.radius = 1.6 ;
	scene.add( directionalLight );
	scene.add( directionalLight.target );

	function hideLight() { directionalLight.visible = false ; };
	function showLight() { directionalLight.visible = true ; };

	function placerSoleil() {
		// par pas fixes, pour que le bord des ombres ne scintille pas quand on marche
		const p = 0.5, c = directionalLight.target.position ;
		c.set( Math.round( player.position.x / p ) * p, Math.round( player.position.y / p ) * p, Math.round( player.position.z / p ) * p );
		directionalLight.position.copy( c ).add( SOLEIL );
	};

	///////////
	/// INIT
	///////////

	var cible = new THREE.Vector3(), direction = new THREE.Vector3(),
		coin = new THREE.Vector3(), cote = new THREE.Vector3(), haut = new THREE.Vector3();
	var tremble = 0 ;

	adaptFOV();
	scene.add( camera );
	cible.copy( player.position );

	function adaptFOV() {
		camera.fov = window.innerHeight > window.innerWidth ? 78 : 62 ;
		camera.updateProjectionMatrix();
	};

	////////////////////////
	///   UPDATE
	////////////////////////

	const amorti = ( v, dt )=> 1 - Math.exp( -v * dt );
	const ecart = ( a, b )=> utils.minDiffRadians( a, b );

	function update( dt ) {

		repos += dt ;

		// CAMÉRA AUTOMATIQUE
		const suivi = controler.suivi(); // { mur, cap, allure }

		if ( recentrage ) {

			const but = suivi.mur !== null ? suivi.mur : utils.toPiRange( Math.PI - suivi.cap ) ;
			const e = ecart( but, voulu.yaw );
			voulu.yaw += e * amorti( 9, dt );
			if ( Math.abs( e ) < 0.03 ) recentrage = false ;

		} else if ( reglages.auto && repos > ATTENTE ) {

			const reprise = Math.min( 1, ( repos - ATTENTE ) / 0.8 );

			if ( suivi.mur !== null ) {

				voulu.yaw += ecart( suivi.mur, voulu.yaw ) * amorti( 3.2 * reprise, dt );
				voulu.pitch += ( 0.16 - voulu.pitch ) * amorti( 1.6 * reprise, dt );

			} else if ( suivi.allure > 0.25 ) {

				// de côté on suit franchement ; si le joueur revient vers la caméra, on ne fait pas demi-tour
				const e = ecart( utils.toPiRange( Math.PI - suivi.cap ), voulu.yaw );
				voulu.yaw += Math.sin( e ) * amorti( 1.25 * reprise * suivi.allure, dt );
				voulu.pitch += ( PENTE - voulu.pitch ) * amorti( 0.7 * reprise, dt );

			};

		};

		vue.yaw += ( voulu.yaw - vue.yaw ) * amorti( 26, dt );
		vue.pitch += ( voulu.pitch - vue.pitch ) * amorti( 26, dt );
		vue.dist += ( voulu.dist - vue.dist ) * amorti( 9, dt );

		// POINT VISÉ : colle au personnage à l'horizontale, amortit les petits sauts
		const px = player.position.x, py = player.position.y + atlas.PLAYERHEIGHT * 0.86, pz = player.position.z ;
		cible.x += ( px - cible.x ) * amorti( 20, dt );
		cible.z += ( pz - cible.z ) * amorti( 20, dt );
		const dy = py - cible.y ;
		cible.y += dy * amorti( Math.abs( dy ) > 0.8 ? 16 : 9, dt );

		placer( dt );
		placerSoleil();

	};

	function placer( dt ) {

		const cp = Math.cos( vue.pitch );
		direction.set( -Math.sin( vue.yaw ) * cp, Math.sin( vue.pitch ), Math.cos( vue.yaw ) * cp );
		cote.set( Math.cos( vue.yaw ), 0, Math.sin( vue.yaw ) );
		haut.crossVectors( direction, cote );

		// cinq rayons : le centre et les coins de l'image
		let libre = vue.dist ;
		for ( let i = 0 ; i < 5 ; i++ ) {
			coin.copy( cible );
			if ( i ) coin.addScaledVector( cote, i & 1 ? 0.13 : -0.13 ).addScaledVector( haut, i & 2 ? 0.09 : -0.09 );
			const d = atlas.rayonLibre( coin, direction, vue.dist + 0.2 );
			if ( d - 0.16 < libre ) libre = d - 0.16 ;
		};
		libre = Math.max( 0.55, libre );

		// on avance vite devant un mur, on recule tranquillement
		recul += ( libre - recul ) * ( dt ? amorti( libre < recul ? 22 : 3.5, dt ) : 1 );

		camera.position.copy( cible ).addScaledVector( direction, recul );
		if ( tremble > 0.001 ) {
			tremble *= Math.exp( -dt * 9 );
			camera.position.y += Math.sin( performance.now() / 17 ) * tremble ;
		};
		camera.lookAt( cible );

	};

	function resetCameraPos() {
		cible.copy( player.position );
		cible.y += atlas.PLAYERHEIGHT * 0.86 ;
		vue.yaw = voulu.yaw ; vue.pitch = voulu.pitch = PENTE ; vue.dist = voulu.dist ;
		recentrage = false ;
		if ( typeof atlas !== 'undefined' && atlas && atlas.getSceneGraph() ) placer( 0 );
		placerSoleil();
	};

	//

	return {
		update,
		tourner,
		zoomer,
		recentrer,
		reglages,
		regler,
		secouer: function( f ) { tremble = Math.min( 0.09, f ); },
		getYaw: function() { return vue.yaw ; },
		setYaw: function( y ) { voulu.yaw = vue.yaw = y ; },
		directionalLight,
		adaptFOV,
		CAMERA_WIDTH,
		resetCameraPos,
		hideLight,
		showLight
	};

};
