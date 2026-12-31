
/* Personnages, edelweiss et bonus.
   Pixel Pause : nouveaux modèles réalistes ( corps MakeHuman CC0, vêtements faits pour le jeu ), toujours animés
   avec les animations d'origine de Félix Mariotto. Un seul fichier par personnage, partagé entre toutes ses copies. */
function AssetManager() {

	const TAILLE_HEROS = 0.62 ;        // hauteur du joueur dans le jeu
	const ECHELLE_PNJ = 0.355 ;        // mètres -> unités du jeu
	const SCALE_EDELWEISS = 0.02 ;
	const PORTEE = 34 ;                // au-delà, on n'affiche ni n'anime

	var currentGraph = 'mountain' ;

	var modeles = {};      // nom -> gltf
	var animations = null ;
	var fleur = null ;

	var pnjs = [];         // campeurs et grand-mères posés sur la carte
	var fleurs = [];       // edelweiss
	var bonuses = [];
	var heros = null ;

	// chargés en premier : le jeu attend ces fichiers
	const choix = lireChoix();
	charger( 'animations' );
	charger( choix.modele );
	charger( 'campeur' );
	charger( 'grandmere' );
	gltfLoader.load( DONNEES + 'edelweiss.glb', ( glb )=> { fleur = glb.scene ; preparerFleur(); } );

	function charger( nom, suite ) {
		if ( modeles[ nom ] ) { if ( suite ) suite(); return };
		gltfLoader.load( DONNEES + 'persos/' + nom + '.glb', ( glb )=> {
			modeles[ nom ] = glb ;
			if ( nom == 'animations' ) animations = glb.animations ;
			else preparerModele( nom, glb );
			if ( suite ) suite();
		}, null, ()=> window.ppChargementRate( nom ) );
	};

	function lireChoix() {
		let c = null ;
		try { c = localStorage.getItem( 'pp-edelweiss-perso' ); } catch ( e ) {}
		if ( [ 'homme', 'femme', 'site' ].indexOf( c ) < 0 || ( c == 'site' && !window.ppPerso ) ) c = 'homme' ;
		return { id: c, modele: c == 'femme' ? 'femme' : 'homme' };
	};

	//////////////////
	///   MODÈLES
	//////////////////

	const teinte = ( hex )=> new THREE.Color( hex ).convertSRGBToLinear();

	function preparerModele( nom, glb ) {

		glb.scene.traverse( ( o )=> {
			if ( !o.isMesh ) return ;
			o.castShadow = true ;
			o.receiveShadow = true ;
			o.frustumCulled = false ;
			const m = o.material ;
			m.skinning = true ;
			m.envMapIntensity = 0 ;
			if ( m.map ) m.map.anisotropy = 4 ;
			if ( m.normalScale ) m.normalScale.set( 0.9, 0.9 );
		} );

		if ( nom == 'grandmere' ) ajouterCanne( glb );

	};

	// tenue, peau et cheveux
	function habiller( scene_, femme ) {

		const s = window.PPB && PPB.skin ? PPB.skin() : { top: '#c93a1e', bot: '#3a4350', hair: '#4a2c1a', acc: '#d4a32a', skin: null, top2: '#24506e' };
		// tenues de montagne ; la peau et les cheveux restent ceux du joueur
		const lin = ( r, v, b )=> new THREE.Color( r, v, b );
		const T = femme ?
			{ veste: lin( .06, .26, .33 ), pantalon: lin( .20, .22, .26 ), bonnet: lin( .70, .36, .06 ), sac: lin( .52, .10, .06 ) } :
			{ veste: lin( .75, .16, .06 ), pantalon: lin( .20, .24, .30 ), bonnet: lin( .12, .30, .44 ), sac: lin( .75, .48, .10 ) };
		const ch = teinte( s.hair ), clair = Math.max( ch.r, ch.g, ch.b );
		T.cheveux = clair < .05 ? ch.multiplyScalar( .05 / Math.max( clair, .004 ) ) : ch ;

		scene_.traverse( ( o )=> {
			if ( !o.isMesh ) return ;
			const m = o.material ;
			if ( T[ m.name ] ) m.color.copy( T[ m.name ] );
			if ( m.name == 'peau' && s.skin ) {
				// la texture porte déjà une carnation moyenne : on ne multiplie que par l'écart
				const c = teinte( s.skin ), ref = teinte( '#e4b48e' );
				m.color.setRGB( Math.min( 1.35, c.r / ref.r ), Math.min( 1.35, c.g / ref.g ), Math.min( 1.35, c.b / ref.b ) );
			};
		} );

	};

	function ajouterCanne( glb ) {

		const ex = glb.parser.json.extras ; if ( !ex || !ex.canne ) return ;
		const main = glb.scene.getObjectByName( 'right-hand1' ); if ( !main ) return ;
		const bois = new THREE.MeshStandardMaterial( { color: teinte( '#5b3a20' ), roughness: 0.7 } );
		const canne = new THREE.Group(); canne.name = 'canne' ;
		const tige = new THREE.Mesh( new THREE.CylinderBufferGeometry( 0.011, 0.008, 0.86, 8 ), bois ); tige.position.y = -0.36 ;
		const crosse = new THREE.Mesh( new THREE.TorusBufferGeometry( 0.042, 0.012, 7, 14, Math.PI ), bois ); crosse.position.set( 0, 0.07, 0.042 ); crosse.rotation.y = Math.PI / 2 ;
		canne.add( tige, crosse );
		tige.castShadow = crosse.castShadow = true ;
		main.add( canne );

	};

	// pose de repos -> actions sur ce squelette ; le bassin est mis à la hauteur du personnage
	function creerActions( model, glb ) {

		const bassin = glb.parser.json.extras.bassin ;
		const mixer = new THREE.AnimationMixer( model ), actions = {};
		for ( let clip of animations ) {
			const c = clip.clone();
			c.tracks = c.tracks.filter( ( t )=> !/^glider/.test( t.name ) || model.getObjectByName( 'glider' ) );
			for ( let t of c.tracks ) if ( t.name == 'pelvis.position' ) {
				t.values = t.values.map( ( v )=> v * bassin );
			};
			actions[ c.name ] = mixer.clipAction( c );
			actions[ c.name ].play();
			actions[ c.name ].setEffectiveWeight( 0 );
		};
		return { mixer, actions };

	};

	//////////////////
	///   JOUEUR
	//////////////////

	function createCharacter() {

		const c = lireChoix();
		const racine = new THREE.Group();
		heros = { racine, mixer: null, actions: {} };
		monter( c );
		return { model: racine, actions: heros.actions };

	};

	function monter( c ) {

		const glb = modeles[ c.modele ];
		while ( heros.racine.children.length ) heros.racine.remove( heros.racine.children[ 0 ] );
		if ( heros.mixer ) heros.mixer.stopAllAction();

		const corps = glb.scene ;
		const e = TAILLE_HEROS / glb.parser.json.extras.hauteur ;
		corps.scale.setScalar( e );
		habiller( corps, c.modele == 'femme' );

		const planeur = modeles.animations.scene.getObjectByName( 'glider' );
		const voile = planeur.clone();
		voile.material = new THREE.MeshStandardMaterial( { color: teinte( '#e2361b' ), roughness: 0.8, side: THREE.DoubleSide } );
		voile.castShadow = true ;
		const porte = new THREE.Group();
		porte.scale.setScalar( 0.075 );
		porte.add( voile );
		porte.position.y = 0.03 ;

		heros.racine.add( corps, porte );

		const { mixer, actions } = creerActions( heros.racine, glb );
		heros.mixer = mixer ;
		for ( let k in heros.actions ) delete heros.actions[ k ];
		Object.assign( heros.actions, actions );

		// le perso du site, si le joueur préfère le garder
		window.ppPersoModele = null ;
		corps.visible = true ;
		if ( c.id == 'site' && window.ppPerso ) {
			try {
				const md = window.ppPerso.construire();
				if ( md ) {
					md.scale.setScalar( 0.34 );
					md.rotation.y = Math.PI ;
					heros.racine.add( md );
					corps.visible = false ;
					window.ppPersoModele = md ;
				};
			} catch ( er ) { console.warn( 'perso', er ); };
		};

	};

	function changerPerso( id ) {

		try { localStorage.setItem( 'pp-edelweiss-perso', id ); } catch ( e ) {}
		const c = lireChoix();
		charger( c.modele, ()=> {
			if ( lireChoix().id !== c.id ) return ; // le joueur a déjà rechangé d'avis
			monter( c );
			charaAnim.preparer();
		} );

	};

	/////////////////////
	///  SUR LA CARTE
	/////////////////////

	function getGraphFromTag( tag ) {
		return /bonus-stamina-1/.test( tag ) ? 'cave-A' : 'mountain' ;
	};

	// une même carte est relue à chaque retour d'une grotte : on ne pose jamais deux fois la même chose
	function dejaPose( liste, tag ) { return liste.some( ( a )=> a.userData.tag == tag ); };

	function poser( liste, asset, logicCube ) {
		asset.position.copy( logicCube.position );
		asset.userData.tag = logicCube.tag ;
		asset.userData.graph = getGraphFromTag( logicCube.tag );
		asset.userData.initPos = asset.position.clone();
		liste.push( asset );
		asset.visible = false ;
		scene.add( asset );
	};

	function creerPNJ( nom, logicCube, bulle ) {

		// le cube lui-même est posé au sol, pour placer la bulle au bon endroit
		logicCube.position.y = Math.floor( logicCube.position.y ) + bulle ;
		if ( dejaPose( pnjs, logicCube.tag ) ) return ;

		const groupe = new THREE.Group(), glb = modeles[ nom ];
		const corps = THREE.SkeletonUtils.clone( glb.scene );
		corps.scale.setScalar( ECHELLE_PNJ );
		groupe.add( corps );
		poser( pnjs, groupe, logicCube );
		groupe.position.y = groupe.userData.initPos.y = Math.floor( logicCube.position.y );

		const { mixer, actions } = creerActions( corps, glb );
		for ( let k in actions ) if ( k != 'idle' ) actions[ k ].stop();
		actions.idle.setEffectiveWeight( 1 );
		actions.idle.setEffectiveTimeScale( nom == 'grandmere' ? 0.55 : 0.75 );
		actions.idle.time = Math.random() * 8 ;

		groupe.userData.pnj = { nom, mixer, corps, tete: corps.getObjectByName( 'head' ), regard: 0, penche: 0, cap: 0,
			bras: [ 'right-arm1', 'right-arm2', 'right-hand1' ].map( ( n )=> corps.getObjectByName( n ) ), canne: corps.getObjectByName( 'canne' ) };

	};

	function createNewLady( logicCube ) { creerPNJ( 'grandmere', logicCube, 0.45 ); };
	function createNewAlpinist( logicCube ) { creerPNJ( 'campeur', logicCube, 0.6 ); };

	// EDELWEISS ET BONUS

	const grainGeo = new THREE.IcosahedronBufferGeometry( 0.016, 0 );
	const OR = new THREE.MeshBasicMaterial( { color: teinte( '#ffe9a8' ), transparent: true, opacity: 0.9, fog: false } );
	const COULEURS = { fall: '#7ec8ff', climb: '#ffb24a', dash: '#ff6a4a', glider: '#c8f06a', boots: '#d79bff' };

	function preparerFleur() {
		fleur.scale.setScalar( SCALE_EDELWEISS );
		fleur.position.y = 0.1 ;
		fleur.traverse( ( o )=> {
			if ( !o.isMesh ) return ;
			o.material = new THREE.MeshStandardMaterial( { map: o.material.map, roughness: 0.85, side: THREE.DoubleSide, emissive: 0x2a2620 } );
			o.castShadow = true ;
		} );
	};

	function etincelles( groupe, matiere ) {
		for ( let i = 0 ; i < 12 ; i++ ) {
			const g = new THREE.Group(), m = new THREE.Mesh( grainGeo, matiere ), h = Math.random();
			m.position.set( 0.16 + Math.random() * 0.14 + ( 1 - h ) * 0.08, h * 0.8 - 0.15, 0 );
			m.scale.setScalar( 1.1 - h * 0.7 );
			g.rotation.y = Math.random() * Math.PI * 2 ;
			g.userData.vitesse = 0.8 + Math.random() * 2 ;
			g.add( m ); groupe.add( g );
		};
	};

	function createNewEdelweiss( logicCube ) {
		if ( dejaPose( fleurs, logicCube.tag ) ) return ;
		const g = new THREE.Group();
		g.add( fleur.clone() );
		etincelles( g, OR );
		poser( fleurs, g, logicCube );
	};

	function createNewBonus( logicCube ) {
		if ( dejaPose( bonuses, logicCube.tag ) ) return ;
		const g = new THREE.Group(), cle = Object.keys( COULEURS ).find( ( k )=> logicCube.tag.indexOf( k ) > -1 );
		const c = teinte( COULEURS[ cle ] || '#ffffff' );
		const cristal = new THREE.Mesh( new THREE.OctahedronBufferGeometry( 0.13, 0 ),
			new THREE.MeshStandardMaterial( { color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.25, flatShading: true } ) );
		cristal.scale.y = 1.45 ;
		g.add( cristal );
		etincelles( g, new THREE.MeshBasicMaterial( { color: c, fog: false } ) );
		poser( bonuses, g, logicCube );
	};

	function updateGraph( destination ) { if ( destination ) currentGraph = destination ; };

	function deleteBonus( bonusName ) {

		const fleurTrouvee = /stamina/.test( bonusName );

		for ( let g of fleurTrouvee ? fleurs : bonuses ) if ( g.userData.tag == bonusName ) g.userData.isDeleted = true ;

		// trouvé avant même d'avoir été posé ( grotte pas encore visitée, partie reprise )
		if ( !dejaPose( fleurTrouvee ? fleurs : bonuses, bonusName ) ) trouvesAvant[ bonusName ] = true ;

		if ( !window.ppRestauration ) bruitages.jouer( 'trouve' );

		if ( fleurTrouvee ) {
			window.ppFleurs = ( window.ppFleurs || 0 ) + 1 ;
			gameState.afficherFleurs();
			if ( window.PPB ) {
				if ( !window.ppRestauration ) { PPB.coins( 8, 'Edelweiss trouvé' ); PPB.record( { flowers: window.ppFleurs } ); };
				PPB.score( 'Edelweiss trouvés <b>' + window.ppFleurs + ' / 7</b>' );
			};
		};

	};

	var trouvesAvant = {};

	//////////////////
	///   IMAGE
	//////////////////

	const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), HAUT = new THREE.Vector3( 0, 1, 0 ), COTE = new THREE.Vector3( 1, 0, 0 ), v = new THREE.Vector3();

	// tourne un os autour d'un axe du monde, par-dessus l'animation
	function tournerOs( os, axe, a ) {
		os.parent.getWorldQuaternion( qA );
		qB.setFromAxisAngle( axe, a );
		os.quaternion.premultiply( qA ).premultiply( qB ).premultiply( qA.inverse() );
	};

	function animerPNJ( groupe, delta ) {

		const p = groupe.userData.pnj, j = atlas.player.position ;
		const dx = j.x - groupe.position.x, dz = j.z - groupe.position.z, dy = j.y - groupe.position.y, d = Math.hypot( dx, dz );

		p.mixer.update( delta );

		// il se tourne vers toi quand tu approches, et te suit des yeux
		const vers = Math.atan2( dx, dz ), pres = d < 2.6 && Math.abs( dy ) < 1.2 ;
		const k = 1 - Math.exp( -delta * 4 );
		if ( pres && d < 1.7 ) p.cap += utils.minDiffRadians( vers, p.cap ) * k * 0.7 ;
		else if ( !pres ) p.cap += utils.minDiffRadians( 0, p.cap ) * k * 0.25 ;
		p.corps.rotation.y = p.cap ;

		const but = pres ? Math.max( -1.05, Math.min( 1.05, utils.minDiffRadians( vers, p.cap ) ) ) : 0 ;
		p.regard += ( but - p.regard ) * k ;
		p.penche += ( ( pres ? Math.max( -0.35, Math.min( 0.35, -dy / Math.max( 0.6, d ) ) ) : 0 ) - p.penche ) * k ;

		groupe.updateMatrixWorld( true );
		if ( p.nom == 'grandmere' ) appuyerSurCanne( p );
		if ( p.tete && ( Math.abs( p.regard ) > 0.01 || Math.abs( p.penche ) > 0.01 ) ) {
			v.copy( COTE ).applyAxisAngle( HAUT, p.cap + p.regard );
			tournerOs( p.tete, HAUT, p.regard );
			tournerOs( p.tete, v, p.penche );
		};

	};

	// bras droit posé sur la canne, plantée devant elle
	const dirA = new THREE.Vector3(), dirB = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3();
	function viser( os, enfant, x, y, z, cap ) {
		os.getWorldPosition( a1 ); enfant.getWorldPosition( a2 );
		dirA.copy( a2 ).sub( a1 ).normalize();
		dirB.set( x, y, z ).applyAxisAngle( HAUT, cap ).normalize();
		os.parent.getWorldQuaternion( qA );
		qB.setFromUnitVectors( dirA, dirB );
		os.quaternion.premultiply( qA ).premultiply( qB ).premultiply( qA.inverse() );
		os.updateMatrixWorld( true );
	};
	function appuyerSurCanne( p ) {
		const [ b1, b2, m ] = p.bras, doigts = m.children.find( ( o )=> o.isBone || o.type == 'Bone' || o.name == 'right-hand2' );
		viser( b1, b2, -0.32, -0.92, 0.22, p.cap );
		viser( b2, m, 0.02, -0.42, 0.9, p.cap );
		if ( doigts ) viser( m, doigts, 0.05, -0.35, 0.94, p.cap );
		if ( p.canne ) {
			// toujours verticale, quel que soit le poignet
			m.getWorldQuaternion( qA );
			p.canne.quaternion.copy( qA.inverse() ).multiply( qB.setFromAxisAngle( HAUT, p.cap ) );
			if ( doigts ) p.canne.position.copy( doigts.position ).multiplyScalar( 0.75 );
		};
	};

	function animerBonus( g, delta, t ) {
		g.rotation.y += delta * 0.7 ;
		g.position.copy( g.userData.initPos );
		g.position.y += Math.sin( t / 700 ) * 0.06 ;
		for ( let c of g.children ) if ( c.userData.vitesse ) c.rotation.y += c.userData.vitesse * delta ;
	};

	function update( delta ) {

		if ( heros && heros.mixer ) heros.mixer.update( delta );
		if ( !atlas || !atlas.player ) return ;

		const j = atlas.player.position, t = performance.now();

		for ( let liste of [ pnjs, fleurs, bonuses ] ) for ( let g of liste ) {
			const u = g.userData ;
			if ( trouvesAvant[ u.tag ] ) u.isDeleted = true ;
			g.visible = !u.isDeleted && u.graph == currentGraph && u.initPos.distanceTo( j ) < PORTEE ;
			if ( !g.visible ) continue ;
			if ( u.pnj ) animerPNJ( g, delta ); else animerBonus( g, delta, t );
		};

	};

	//

	return {
		createCharacter,
		changerPerso,
		lireChoix,
		createNewLady,
		createNewAlpinist,
		createNewEdelweiss,
		createNewBonus,
		updateGraph,
		update,
		deleteBonus
	};

};
