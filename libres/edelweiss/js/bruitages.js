
/* Pixel Pause : petits bruitages fabriqués à la volée ( pas, prises, sauts, réception, trouvailles ), sans fichier son. */
function Bruitages() {

    var ctx = null, sortie = null, souffle = null, avant = 0 ;
    var volume = 1 ;
    try { const v = parseFloat( localStorage.getItem( 'pp-edelweiss-son' ) ); if ( v >= 0 && v <= 1 ) volume = v ; } catch ( e ) {}

    function demarrer() {
        if ( ctx ) return ;
        try {
            ctx = THREE.AudioContext.getContext();
            sortie = ctx.createGain(); sortie.gain.value = volume * 0.5 ; sortie.connect( ctx.destination );
            souffle = ctx.createBuffer( 1, ctx.sampleRate * 0.5, ctx.sampleRate );
            const d = souffle.getChannelData( 0 );
            for ( let i = 0 ; i < d.length ; i++ ) d[ i ] = Math.random() * 2 - 1 ;
        } catch ( e ) { ctx = null ; };
    };

    function bruit( f, q, duree, gain, retard ) {
        const t = ctx.currentTime + ( retard || 0 ), s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = souffle ; b.type = 'bandpass' ; b.frequency.value = f * ( 0.88 + Math.random() * 0.24 ); b.Q.value = q ;
        g.gain.setValueAtTime( 0.0001, t ); g.gain.exponentialRampToValueAtTime( gain, t + 0.006 ); g.gain.exponentialRampToValueAtTime( 0.0001, t + duree );
        s.connect( b ); b.connect( g ); g.connect( sortie );
        s.start( t, Math.random() * 0.3, duree + 0.02 );
    };

    function note( f, t0, duree, gain ) {
        const t = ctx.currentTime + t0, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle' ; o.frequency.value = f ;
        g.gain.setValueAtTime( 0.0001, t ); g.gain.exponentialRampToValueAtTime( gain, t + 0.02 ); g.gain.exponentialRampToValueAtTime( 0.0001, t + duree );
        o.connect( g ); g.connect( sortie ); o.start( t ); o.stop( t + duree + 0.05 );
    };

    function jouer( nom, force ) {

        if ( !ctx || volume === 0 ) return ;
        const f = Math.min( 1, force === undefined ? 1 : force );
        switch ( nom ) {
            case 'pas' : bruit( 420, 0.8, 0.09, 0.10 * f ); bruit( 1700, 0.7, 0.05, 0.035 * f, 0.012 ); break ;
            case 'prise' : bruit( 900, 0.9, 0.10, 0.075 ); bruit( 2600, 1, 0.06, 0.02, 0.03 ); break ;
            case 'saut' : bruit( 700, 0.6, 0.16, 0.10 ); break ;
            case 'reception' : bruit( 170, 0.7, 0.20, 0.45 * f ); bruit( 900, 0.6, 0.10, 0.10 * f ); break ;
            case 'trouve' : [ 659, 784, 988, 1319 ].forEach( ( h, i )=> note( h, i * 0.09, 0.55, 0.16 ) ); break ;
            case 'camp' : [ 523, 784 ].forEach( ( h, i )=> note( h, i * 0.12, 0.5, 0.12 ) ); break ;
        };

    };

    // pas et prises calés sur l'animation
    function update() {

        if ( !ctx ) return ;
        const e = charaAnim.getAnimState();
        let p = 0, nom = null ;
        if ( e == 'running' ) { p = Math.floor( charaAnim.phase( 'run' ) * 2 ); nom = 'pas' ; }
        else if ( e == 'climbing' ) { p = Math.floor( charaAnim.phase( charaAnim.getGrimpe() ) * 2 ); nom = 'prise' ; };
        if ( nom && p !== avant ) jouer( nom, input.params.force );
        avant = p ;

    };

    return {
        demarrer, jouer, update,
        getVolume: ()=> volume,
        setVolume: ( v )=> { volume = v ; if ( sortie ) sortie.gain.value = v * 0.5 ; try { localStorage.setItem( 'pp-edelweiss-son', v ); } catch ( e ) {} }
    };

};
