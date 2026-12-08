/* Pixel Pause : manette pour Edelweiss (le jeu d'origine ne la gère pas).
   Stick gauche / croix = flèches, A ou B = Espace (sauter, parler, valider), A sur l'écran titre = Jouer. */
(function(){
	'use strict';
	if ( !navigator.getGamepads ) return;
	var held = {};
	function send( type, code ) {
		var key = { ArrowLeft:'ArrowLeft', ArrowRight:'ArrowRight', ArrowUp:'ArrowUp', ArrowDown:'ArrowDown', Space:' ' }[ code ];
		try { window.dispatchEvent( new KeyboardEvent( type, { code: code, key: key, bubbles: true, cancelable: true } ) ); } catch ( e ) {}
	}
	function set( code, on ) {
		if ( on && !held[ code ] ) { held[ code ] = 1; send( 'keydown', code ); }
		else if ( !on && held[ code ] ) { delete held[ code ]; send( 'keyup', code ); }
	}
	var aWas = false;
	function poll() {
		var pads = navigator.getGamepads(), p = null;
		for ( var i = 0; i < pads.length; i++ ) if ( pads[ i ] && pads[ i ].connected ) { p = pads[ i ]; break; }
		if ( p ) {
			var b = function( i ) { return !!( p.buttons[ i ] && p.buttons[ i ].pressed ); };
			var x = p.axes[ 0 ] || 0, y = p.axes[ 1 ] || 0;
			set( 'ArrowLeft', b( 14 ) || x < -0.4 );
			set( 'ArrowRight', b( 15 ) || x > 0.4 );
			set( 'ArrowUp', b( 12 ) || y < -0.4 );
			set( 'ArrowDown', b( 13 ) || y > 0.4 );
			var a = b( 0 ) || b( 1 );
			var menu = document.getElementById( 'start-menu' );
			if ( a && !aWas && menu && getComputedStyle( menu ).display !== 'none' ) {
				var btn = document.getElementById( 'start-button' );
				if ( btn ) btn.click();
			} else {
				set( 'Space', a );
			}
			aWas = a;
		}
		requestAnimationFrame( poll );
	}
	requestAnimationFrame( poll );
})();
