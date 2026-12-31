/* Pixel Pause : matière du décor. Les cartes d'origine n'ont que seize couleurs unies ; ici la roche, le bois,
   l'herbe, le sable et l'eau reçoivent chacun leur relief, calculé sur place ( aucun fichier de plus à charger ). */
function Decor() {

    const communs = {
        uTemps: { value: 0 },
        uDetail: { value: 1 },
        uNeige: { value: 1 },
        uOeil: { value: camera.position },
        uCible: { value: new THREE.Vector3( 0, -99, 0 ) },
        uSoleil: { value: new THREE.Vector3( 0.4, 0.8, 0.45 ).normalize() }
    };

    const ENTETE = `
        varying vec3 vP ;
        varying vec3 vN ;
        uniform float uTemps ;
        uniform float uDetail ;
        uniform float uNeige ;
        uniform vec3 uSoleil ;
        // la position de la caméra n'est pas fournie par three.js à cette matière
        uniform vec3 uOeil ;
        uniform vec3 uCible ;

        float hacher( vec3 p ) {
            p = fract( p * vec3( .1031, .1030, .0973 ) );
            p += dot( p, p.yzx + 33.33 );
            return fract( ( p.x + p.y ) * p.z );
        }

        float bruit3( vec3 p ) {
            vec3 i = floor( p ), f = fract( p );
            f = f * f * ( 3. - 2. * f );
            return mix(
                mix( mix( hacher( i ), hacher( i + vec3( 1, 0, 0 ) ), f.x ), mix( hacher( i + vec3( 0, 1, 0 ) ), hacher( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
                mix( mix( hacher( i + vec3( 0, 0, 1 ) ), hacher( i + vec3( 1, 0, 1 ) ), f.x ), mix( hacher( i + vec3( 0, 1, 1 ) ), hacher( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
        }

        float relief( vec3 p ) { return bruit3( p ) * .62 + bruit3( p * 2.7 + 7.3 ) * .38 ; }

        // une poutre ou une branche entre la caméra et le joueur devient une trame qu'on voit à travers
        void degagerVue() {
            vec3 axe = uCible - uOeil ;
            float t = dot( vP - uOeil, axe ) / dot( axe, axe );
            if ( t < .02 || t > .84 ) return ;
            float d = length( vP - uOeil - axe * t );
            float g = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( .06711056, .00583715 ) ) ) );
            if ( g > .12 + smoothstep( .20, .38, d ) ) discard ;
        }

        vec3 matiereDecor( vec3 c ) {

            float grand = max( c.r, max( c.g, c.b ) ), sat = ( grand - min( c.r, min( c.g, c.b ) ) ) / max( grand, .001 );
            float loin = distance( vP, uOeil );
            float pres = 1. - smoothstep( 7., 22., loin );
            float haut = smoothstep( .55, .85, vN.y );

            // EAU
            if ( c.b > c.r * 2. ) {
                #ifndef MER
                    if ( vP.y < .6 ) discard ; // la mer du village a sa propre surface, qui se fond dans la brume
                #endif
                vec2 q = vP.xz ;
                float t = uTemps ;
                float a = bruit3( vec3( q * 1.1 + t * .18, t * .22 ) ), b = bruit3( vec3( q * 2.6 - t * .3, t * .4 + 9. ) );
                float a2 = bruit3( vec3( ( q + vec2( .22, 0. ) ) * 1.1 + t * .18, t * .22 ) ), b2 = bruit3( vec3( ( q + vec2( 0., .16 ) ) * 2.6 - t * .3, t * .4 + 9. ) );
                vec3 n = normalize( vec3( ( a - a2 ) * .8, 1., ( b - b2 ) * .5 ) );
                vec3 v = normalize( uOeil - vP );
                float f = pow( 1. - max( dot( v, n ), 0. ), 3. );
                vec3 eau = mix( vec3( .010, .115, .155 ), vec3( .045, .30, .33 ), a * .6 + b * .4 );
                eau = mix( eau, vec3( .50, .68, .80 ), clamp( f, 0., 1. ) * .8 );
                float eclat = pow( max( dot( reflect( -v, n ), uSoleil ), 0. ), 60. );
                eau += eclat * vec3( 1., .92, .75 ) * .55 * uNeige ;
                eau += smoothstep( .74, .86, a * .5 + b * .5 ) * .16 ;
                return eau ;
            }

            if ( grand > .7 && sat < .1 ) c *= .66 ; // le blanc pur brûlait au soleil
            float gros = bruit3( vP * .55 + 3.1 );

            // VERDURE
            if ( c.g > c.r * 1.04 ) {
                c *= vec3( .62, .66, .50 );
                c *= .72 + .56 * gros ;
                c = mix( c, c * vec3( 1.32, 1.04, .7 ), smoothstep( .45, .8, bruit3( vP * 1.7 ) ) * .55 );
                c *= 1. + ( bruit3( vP * vec3( 21., 6., 21. ) ) - .5 ) * .6 * pres * uDetail ;
                c *= 1. + ( bruit3( vP * vec3( 60., 14., 60. ) ) - .5 ) * .55 * pres * haut * uDetail ;
                c = mix( c, vec3( .20, .15, .085 ), smoothstep( .66, .78, bruit3( vP * 1.3 + 40. ) ) * haut * .55 * uNeige );
            }

            // BOIS ET CHAUME
            else if ( sat > .7 ) {
                float fil = bruit3( vP * vec3( 5., 5., 5. ) + bruit3( vP * 9. ) * 1.6 );
                c *= .74 + .5 * fil ;
                if ( grand < .4 ) {
                    vec3 u = vP + vec3( 0., bruit3( vP * 4. ) * .06, 0. );
                    float veine = abs( fract( ( u.x + u.y * .37 + u.z ) * 11. ) - .5 ) * 2. ;
                    c *= 1. - smoothstep( .74, 1., veine ) * .22 * pres * uDetail ;
                } else {
                    // toile des tentes et chaume : trame fine
                    c *= vec3( .86, .84, .88 ) * ( 1. + ( bruit3( vP * vec3( 70., 24., 70. ) ) - .5 ) * .42 * pres * uDetail );
                }
            }

            // ROCHE, SABLE ET ENDUIT
            else {
                float strates = bruit3( vec3( vP.x * .5, vP.y * 2.6 + gros * 2.2, vP.z * .5 ) );
                float r0 = relief( vP * 3.1 );
                c *= .56 + .34 * gros + .44 * mix( strates, .6, haut ) + .18 * r0 ;

                if ( uDetail > .5 && pres > .01 ) {
                    float r1 = relief( vP * 9. ), r2 = relief( ( vP + uSoleil * .035 ) * 9. );
                    c *= 1. + ( r1 - r2 ) * .95 * pres * ( sat < .5 ? 1. : .55 );
                    float grain = bruit3( vP * 46. );
                    c *= 1. + ( grain - .5 ) * .16 * pres ;
                }

                // fissures dans la pierre
                if ( sat < .3 || ( sat < .5 && vP.y > 9. ) ) {
                    float fis = abs( bruit3( vP * vec3( 1.5, .8, 1.5 ) + r0 * .7 ) - .5 );
                    c *= 1. - ( 1. - smoothstep( .0, .035, fis ) ) * ( sat < .3 ? .34 : .12 ) * ( 1. - haut * .6 ) * ( .35 + .65 * pres );
                    c = mix( c, c * vec3( 1.10, 1.0, .86 ), smoothstep( .5, .8, strates ) * .8 );
                }

                // mousse et herbe rase sur les replats
                float touffe = smoothstep( .56, .70, bruit3( vP * .9 + 21. ) + ( r0 - .5 ) * .35 ) * haut ;
                c = mix( c, vec3( .155, .205, .055 ) * ( .7 + .7 * r0 ), touffe * .62 * uNeige );
            }

            return c ;

        }

        vec3 neiger( vec3 c ) {
            float h = smoothstep( NEIGE_BAS, NEIGE_HAUT, vP.y + bruit3( vP * .7 ) * 3. );
            float n = smoothstep( .35, .75, vN.y + ( bruit3( vP * 5. ) - .5 ) * .5 ) * h * uNeige ;
            return mix( c, vec3( .47, .51, .56 ) * ( .80 + .22 * bruit3( vP * 1.6 ) + .16 * bruit3( vP * 14. ) ), n * .93 );
        }
    ` ;

    function matiere( map, mer ) {

        const m = new THREE.MeshLambertMaterial( { map, side: THREE.FrontSide, transparent: !!mer } );
        if ( mer ) m.defines = { MER: 1 };

        m.onBeforeCompile = ( s )=> {

            Object.assign( s.uniforms, communs );

            s.vertexShader = 'varying vec3 vP ;\nvarying vec3 vN ;\n' + s.vertexShader.replace( '#include <project_vertex>', `
                vP = ( modelMatrix * vec4( transformed, 1. ) ).xyz ;
                vN = normalize( mat3( modelMatrix ) * normal );
                #include <project_vertex>` );

            s.fragmentShader = ENTETE.replace( 'NEIGE_BAS', Decor.NEIGE[ 0 ].toFixed( 1 ) ).replace( 'NEIGE_HAUT', Decor.NEIGE[ 1 ].toFixed( 1 ) ) +
                s.fragmentShader.replace( '#include <map_fragment>', `degagerVue();
                #include <map_fragment>
                diffuseColor.rgb = neiger( matiereDecor( diffuseColor.rgb ) );
                #ifdef MER
                    diffuseColor.a = 1. - smoothstep( 20., 40., distance( vP, uOeil ) );
                #endif` );

        };

        return m ;

    };

    var partagee = null ;

    return {
        // toutes les cartes ont la même palette : une seule matière pour tout le décor
        matiere: ( map )=> partagee || ( partagee = matiere( map ) ),
        mer: ( map )=> matiere( map, true ),
        update: ( delta )=> { communs.uTemps.value += delta ; if ( atlas && atlas.player ) { communs.uCible.value.copy( atlas.player.position ); communs.uCible.value.y += 0.42 ; } },
        regler: ( detail )=> { communs.uDetail.value = detail ? 1 : 0 ; },
        dehors: ( oui )=> { communs.uNeige.value = oui ? 1 : 0 ; },
        soleil: ( v )=> communs.uSoleil.value.copy( v ).normalize()
    };

};

// hauteurs où la neige commence et où elle couvre tout
Decor.NEIGE = [ 104, 150 ];
