/* Pixel Pause : ajouts à Radius Raid
   - l'écran de jeu (800 x 600) s'agrandit ou rétrécit pour remplir la fenêtre ;
   - manette : stick gauche / croix pour bouger, stick droit pour viser, RT ou A pour tirer,
     Start pour la pause (hors du site), Y pour le tir auto ; dans les menus, la croix choisit un bouton et A valide. */
$.kbState = { up: 0, down: 0, left: 0, right: 0, f: 0, m: 0, p: 0 };
$.gpState = { up: 0, down: 0, left: 0, right: 0, f: 0, m: 0, p: 0 };
$.gpAimOn = 0;
$.gpPrev = {};
$.gpSel = 0;
$.gpRepeat = 0;

$.fitScreen = function() {
	if( !$.wrap ) { return; }
	var w = $.cw + 20, h = $.ch + 20;
	var s = Math.min( window.innerWidth / w, window.innerHeight / h );
	$.wrap.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
};

/* le stick droit vise autour du vaisseau */
$.gpAim = function() {
	if( !$.gpAimOn || $.state !== 'play' || !$.hero ) { return false; }
	$.mouse.x = $.hero.x + $.gpAimX * 160;
	$.mouse.y = $.hero.y + $.gpAimY * 160;
	$.mouse.sx = $.mouse.x + $.screen.x;
	$.mouse.sy = $.mouse.y + $.screen.y;
	return true;
};

$.gpFirstPad = function() {
	var pads = navigator.getGamepads ? navigator.getGamepads() : [];
	for( var i = 0; i < pads.length; i++ ) {
		if( pads[ i ] && pads[ i ].connected ) { return pads[ i ]; }
	}
	return null;
};

/* place le curseur sur un bouton du menu */
$.gpPoint = function( b ) {
	var sc = $.cScale || 1;
	$.mouse.ax = $.cOffset.left + b.cx * sc;
	$.mouse.ay = $.cOffset.top + b.cy * sc;
	$.mousescreen();
};

$.gamepadUpdate = function() {
	var p = $.gpFirstPad(), k;
	var g = { up: 0, down: 0, left: 0, right: 0, a: 0, fire: 0, start: 0, y: 0, b: 0 };
	if( p ) {
		var bt = function( i ) { return p.buttons[ i ] && p.buttons[ i ].pressed ? 1 : 0; };
		var ax = p.axes;
		var lx = ax[ 0 ] || 0, ly = ax[ 1 ] || 0, rx = ax[ 2 ] || 0, ry = ax[ 3 ] || 0;
		g.up = bt( 12 ) || ly < -0.45 ? 1 : 0;
		g.down = bt( 13 ) || ly > 0.45 ? 1 : 0;
		g.left = bt( 14 ) || lx < -0.45 ? 1 : 0;
		g.right = bt( 15 ) || lx > 0.45 ? 1 : 0;
		g.a = bt( 0 );
		g.b = bt( 1 );
		g.y = bt( 3 );
		g.fire = bt( 7 ) || bt( 5 ) || bt( 0 );
		g.start = bt( 9 );
		var mag = Math.sqrt( rx * rx + ry * ry );
		if( mag > 0.3 ) {
			$.gpAimOn = 1;
			$.gpAimX = rx / mag;
			$.gpAimY = ry / mag;
		}
	}
	var prev = $.gpPrev;
	var edge = function( n ) { return g[ n ] && !prev[ n ]; };

	/* Start : la pause est gérée par Pixel Pause quand le jeu est dans le site */
	$.gpState.p = document.documentElement.classList.contains( 'pp-dans-site' ) ? 0 : g.start;
	$.gpState.f = g.y;
	if( $.state === 'play' ) {
		$.gpState.up = g.up; $.gpState.down = g.down; $.gpState.left = g.left; $.gpState.right = g.right;
		if( p ) {
			if( g.fire ) { $.mouse.down = 1; $.gpFiring = 1; }
			else if( $.gpFiring ) { $.mouse.down = 0; $.gpFiring = 0; }
		}
	} else {
		$.gpState.up = $.gpState.down = $.gpState.left = $.gpState.right = 0;
		$.gpFiring = 0;
		var n = $.buttons ? $.buttons.length : 0;
		if( p && n ) {
			var now = Date.now(), dir = 0;
			if( g.up || g.left ) { dir = -1; }
			if( g.down || g.right ) { dir = 1; }
			var fresh = ( g.up && !prev.up ) || ( g.down && !prev.down ) || ( g.left && !prev.left ) || ( g.right && !prev.right );
			if( dir && ( fresh || now > $.gpRepeat ) ) {
				if( $.gpMenuState !== $.state || $.gpSel >= n ) { $.gpSel = 0; }
				else { $.gpSel = ( $.gpSel + dir + n ) % n; }
				$.gpMenuState = $.state;
				$.gpPoint( $.buttons[ $.gpSel ] );
				$.gpRepeat = now + ( fresh ? 380 : 160 );
			}
			if( edge( 'a' ) ) {
				if( $.gpMenuState !== $.state || $.gpSel >= n ) { $.gpSel = 0; $.gpMenuState = $.state; }
				$.gpPoint( $.buttons[ $.gpSel ] );
				$.mouse.down = 1;
			}
		}
	}
	for( k in $.kbState ) {
		$.keys.state[ k ] = $.kbState[ k ] || $.gpState[ k ] ? 1 : 0;
	}
	$.gpPrev = g;
};

window.addEventListener( 'resize', function() { if( $.resizecb ) { $.resizecb(); } } );
