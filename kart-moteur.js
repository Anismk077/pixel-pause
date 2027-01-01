/* Pixel Pause — Pixel Kart (refait le 01/01/2027) : les règles et la conduite, sans aucune image (ça tourne aussi sans navigateur, pour les tests).
   Images 3D : kart-monde.js. Sons : kart-son.js. Menu, parcours, affichage et salon : kart.js.
   Une course S = neuf(K) : K = {c: circuit 0…59, inv: à l'envers, tours, mode, nb: karts en tout, f: force des robots 0…1, lim, but, objets, d: graine}
   Modes : course, duel, chrono, pieces, derive, elim, ballons, montre (contre la montre sans fin).
   Un kart k : x, y, z, h (direction du nez), m (direction du mouvement), v ; loin = piloté par un autre joueur du salon. */
window.PP_KART=(function(){
  'use strict';
  var X={},W=X.W=16,NS=X.NS=1400,PI=Math.PI,hyp=Math.hypot,ab=Math.abs,mi=Math.min,ma=Math.max;
  /* 60 circuits (3 par terrain), dessinés par un programme puis choisis : x, z, x, z… le premier point est la ligne de départ */
  var CIR=[[-25,45,-7,29,11,13,31,-2,55,-5,75,9,87,30,88,53,73,72,58,91,60,115,77,132,90,152,86,176,67,190,43,191,24,176,4,162,-19,164,-40,177,-64,176,-82,162,-94,140,-92,117,-77,97,-60,79,-43,62],[69,126,56,147,44,167,30,187,14,202,-10,203,-27,188,-31,165,-30,141,-39,120,-58,106,-79,97,-101,87,-113,66,-107,45,-87,33,-64,36,-41,34,-23,20,-3,6,21,7,43,6,61,-10,80,-22,103,-19,120,-2,123,21,114,43,104,64,92,85,81,105],[-15,190,-38,188,-63,185,-86,181,-111,177,-133,170,-146,150,-140,127,-120,113,-106,95,-100,72,-83,55,-60,52,-38,42,-28,21,-23,-3,-5,-17,19,-18,39,-7,47,15,50,39,67,55,89,65,101,85,103,109,115,129,138,137,158,150,163,172,151,193,130,201,105,201,81,199,57,197,33,195,9,193],[-31,138,-53,128,-75,118,-94,103,-98,80,-83,62,-59,59,-36,58,-20,40,-7,19,16,14,37,25,44,47,45,71,59,90,82,99,102,112,109,134,103,157,84,172,61,171,37,164,14,155,-8,147],[-79,99,-90,78,-100,56,-110,34,-112,11,-99,-9,-77,-14,-56,-4,-38,12,-15,15,7,7,28,-6,50,-14,73,-12,88,6,85,29,70,46,63,69,70,92,70,115,54,133,42,153,41,176,28,196,6,205,-16,200,-32,182,-45,162,-57,141,-68,120],[-3,-8,20,-13,42,-19,66,-23,89,-26,111,-18,126,1,130,23,120,44,101,56,86,74,82,96,67,114,44,124,23,132,9,151,9,174,0,196,-22,205,-43,198,-59,180,-79,171,-103,170,-126,162,-138,143,-135,120,-118,104,-109,83,-113,60,-111,37,-93,21,-72,12,-49,5,-27,-1],[-68,83,-64,59,-60,35,-54,11,-41,-8,-18,-13,5,-4,20,14,22,38,25,62,44,77,66,86,76,107,74,131,58,149,34,150,11,145,-9,157,-18,179,-34,197,-57,197,-73,179,-75,155,-73,131,-71,107],[-98,69,-94,44,-90,21,-84,-3,-76,-25,-57,-39,-34,-36,-16,-20,-10,4,-4,26,12,44,34,51,59,53,81,64,92,84,88,108,72,124,49,133,36,152,22,172,-2,177,-25,178,-43,194,-56,213,-79,220,-101,209,-111,188,-111,164,-108,141,-105,116,-102,93],[22,3,46,7,69,11,93,15,115,22,128,42,122,65,102,77,84,92,80,115,72,137,52,149,29,156,16,176,1,194,-22,199,-43,189,-51,166,-53,142,-68,125,-92,120,-111,107,-117,84,-122,60,-140,46,-158,30,-160,8,-144,-9,-121,-13,-97,-12,-73,-9,-49,-6,-25,-3,-2,0],[8,134,-12,148,-31,163,-54,173,-76,166,-85,144,-76,122,-63,102,-62,79,-75,57,-78,34,-64,15,-41,8,-19,18,2,28,26,21,46,8,69,9,87,25,92,48,81,69,63,87,45,103,26,119],[-5,185,-29,181,-53,177,-77,172,-100,164,-116,147,-120,123,-120,99,-115,75,-101,56,-77,51,-53,48,-36,31,-19,15,5,15,21,33,34,53,57,62,75,77,79,101,88,123,107,138,119,159,113,182,92,194,68,193,44,191,20,188],[59,-2,84,1,107,5,131,9,154,15,176,25,185,46,181,70,164,85,139,88,116,85,92,82,68,81,45,89,32,109,18,129,-4,135,-28,134,-49,144,-59,166,-69,187,-92,196,-114,189,-125,168,-129,145,-145,127,-167,119,-183,101,-183,78,-169,58,-147,51,-123,52,-101,44,-90,22,-81,1,-60,-11,-37,-12,-12,-10,11,-8,36,-5],[-16,4,7,-2,31,-9,54,-14,78,-19,103,-22,124,-11,134,10,131,34,114,50,94,64,86,87,81,110,62,125,44,141,42,165,36,188,15,201,-7,196,-21,176,-26,152,-30,128,-38,106,-56,89,-79,82,-98,68,-101,44,-86,26,-63,18,-39,11],[27,27,46,40,66,54,85,68,100,86,100,109,100,132,112,152,114,176,100,193,77,197,55,189,34,177,11,173,-9,183,-26,199,-48,204,-69,191,-75,169,-70,146,-76,124,-91,106,-98,83,-90,61,-93,38,-108,20,-113,-3,-100,-22,-77,-28,-55,-21,-34,-10,-13,3,7,15],[-87,126,-107,111,-125,96,-144,80,-162,65,-175,44,-173,22,-154,7,-131,6,-108,16,-85,18,-66,3,-47,-10,-23,-6,-2,5,22,3,42,-8,66,-13,87,-2,109,7,132,3,156,9,166,29,159,52,142,68,125,86,117,107,127,130,140,149,140,174,126,192,102,193,81,183,57,183,36,194,12,193,-9,182,-29,168,-48,155,-68,140],[-90,96,-100,74,-109,52,-118,29,-123,7,-113,-15,-92,-23,-70,-12,-54,7,-32,12,-9,3,14,3,32,18,50,35,73,40,95,48,104,69,94,90,73,101,51,111,35,129,35,152,40,176,31,197,10,211,-14,214,-34,203,-47,183,-59,162,-69,140,-80,119],[33,191,14,207,-3,223,-22,238,-43,249,-67,246,-87,235,-98,213,-92,192,-76,173,-72,150,-84,129,-98,110,-102,87,-90,67,-83,44,-93,23,-106,3,-102,-20,-86,-38,-66,-49,-42,-46,-25,-31,-3,-21,19,-29,35,-48,53,-61,77,-59,97,-46,106,-24,97,-3,81,16,76,38,87,60,101,78,108,101,99,122,83,141,67,157,50,175],[27,27,37,6,47,-16,59,-37,75,-54,97,-58,118,-44,126,-23,122,0,112,23,102,44,94,66,97,89,112,109,119,131,116,154,121,176,135,196,138,219,123,236,98,237,78,225,60,211,39,200,15,202,-4,215,-26,218,-51,214,-73,221,-93,232,-116,231,-134,215,-139,192,-131,170,-118,151,-100,134,-78,130,-55,134,-31,130,-15,113,-3,93,7,71,17,49],[-21,175,-44,165,-66,155,-87,143,-107,130,-117,109,-109,86,-91,69,-68,64,-44,67,-23,57,-10,36,0,14,9,-7,27,-24,51,-23,68,-6,69,18,67,42,81,61,100,75,106,97,98,120,99,144,115,162,123,184,113,206,92,216,68,211,46,203,23,194,1,185],[88,135,69,149,49,163,30,176,8,187,-15,184,-33,168,-52,155,-75,155,-97,166,-119,173,-142,168,-157,151,-158,129,-142,111,-128,92,-131,68,-142,48,-140,24,-125,8,-104,-2,-79,-3,-62,12,-43,27,-20,26,1,13,22,4,44,7,61,24,79,39,102,39,123,29,146,30,161,48,159,71,143,90,125,105,106,120],[-149,22,-153,-2,-157,-24,-151,-48,-131,-61,-109,-60,-87,-49,-75,-28,-59,-12,-35,-7,-12,-1,0,18,9,41,30,52,52,59,70,74,78,98,94,113,118,115,142,118,159,134,162,157,151,179,130,188,107,195,91,213,78,232,55,239,34,228,25,207,25,183,25,159,17,137,-4,125,-28,123,-51,125,-75,127,-100,124,-119,114,-130,92,-137,68,-143,46],[13,7,36,4,61,2,84,1,106,7,117,28,109,49,91,64,82,85,85,109,93,131,97,155,89,176,68,185,45,180,31,162,20,141,-2,131,-25,133,-47,126,-61,106,-80,94,-102,89,-118,71,-117,48,-103,30,-80,23,-57,18,-34,14,-10,10],[116,111,117,135,117,159,116,184,110,207,91,221,68,218,55,199,47,176,26,165,2,166,-19,157,-30,135,-46,118,-70,116,-92,111,-106,91,-107,67,-92,49,-69,42,-50,29,-42,6,-34,-18,-18,-35,5,-42,26,-32,40,-12,62,-3,86,-1,103,15,109,38,112,63,114,87],[-60,226,-83,222,-108,216,-131,211,-153,203,-171,189,-176,165,-170,142,-152,128,-127,128,-103,126,-87,110,-79,87,-61,71,-39,63,-27,43,-23,20,-20,-5,-16,-29,-5,-49,18,-57,41,-51,55,-33,60,-10,72,11,94,20,113,33,120,57,119,80,128,102,148,114,164,132,163,155,148,173,125,178,101,182,87,201,78,223,59,238,35,240,12,237,-12,234,-37,230],[50,138,33,155,16,171,-2,188,-21,202,-44,208,-66,201,-83,185,-84,161,-72,140,-65,118,-73,96,-89,77,-107,61,-122,43,-125,20,-113,0,-89,-5,-69,6,-46,12,-25,2,-4,-8,19,0,37,15,60,17,82,7,106,8,123,23,126,46,115,67,100,85,83,104,67,121],[48,9,65,25,83,42,99,60,104,83,92,103,78,123,80,146,94,165,97,189,84,208,62,220,39,217,20,203,-3,195,-25,204,-44,220,-63,233,-88,234,-107,221,-115,199,-104,177,-87,161,-81,138,-93,118,-109,99,-106,76,-92,57,-87,33,-98,13,-105,-10,-94,-31,-75,-44,-52,-54,-29,-51,-8,-37,11,-23,30,-7],[120,87,121,110,121,135,120,158,111,180,90,189,66,188,43,184,20,181,-3,190,-12,211,-19,234,-38,246,-60,240,-72,220,-78,197,-97,182,-116,170,-123,147,-111,127,-91,117,-76,98,-73,75,-64,53,-43,42,-20,35,-6,17,-3,-6,-3,-30,7,-50,30,-56,49,-44,64,-26,87,-19,106,-7,114,16,117,39,119,64],[-40,148,-61,136,-81,125,-102,113,-121,99,-132,78,-125,55,-108,41,-84,38,-62,45,-40,37,-26,19,-7,3,16,2,37,13,59,22,81,19,100,5,124,1,141,15,143,38,133,59,119,79,107,100,102,122,112,144,120,165,111,187,91,198,67,198,45,190,24,180,2,170,-19,159],[104,65,99,89,94,111,87,135,77,155,55,165,31,170,14,185,5,208,-9,226,-32,231,-53,222,-67,202,-65,178,-70,156,-89,141,-106,126,-110,102,-100,81,-81,67,-57,65,-35,60,-21,41,-16,17,-1,-1,22,-6,44,-13,58,-33,75,-48,98,-48,114,-30,115,-6,112,18,108,41],[-92,27,-79,7,-65,-12,-50,-32,-31,-45,-8,-42,14,-35,37,-44,52,-62,73,-73,95,-66,109,-48,112,-24,105,-2,100,21,106,43,117,64,115,88,109,111,115,133,132,149,140,172,133,194,116,210,93,211,73,200,54,184,36,169,15,159,-7,165,-24,184,-35,204,-45,225,-58,245,-77,258,-101,256,-119,241,-123,219,-117,196,-116,173,-130,152,-142,132,-139,109,-129,88,-116,66,-104,46],[-96,80,-93,56,-90,32,-86,8,-77,-14,-55,-25,-34,-15,-26,7,-15,29,6,39,30,40,55,41,79,46,95,63,97,88,81,104,57,108,36,120,27,142,11,159,-13,167,-34,177,-45,199,-62,216,-86,218,-102,201,-106,177,-104,153,-102,129,-99,104],[93,154,71,164,49,174,27,182,4,186,-17,174,-32,156,-55,148,-78,154,-98,167,-118,179,-141,187,-163,181,-179,163,-185,140,-176,119,-157,105,-144,86,-147,62,-146,39,-129,23,-106,11,-84,2,-62,-5,-38,-5,-19,9,-2,26,20,31,42,22,65,17,85,30,100,48,121,57,144,49,167,48,185,65,188,88,176,108,156,122,136,133,114,144],[-142,40,-140,15,-139,-8,-136,-33,-128,-54,-107,-65,-85,-58,-71,-38,-60,-18,-40,-3,-21,10,-10,31,-2,53,19,65,42,67,62,80,68,102,76,126,94,139,116,151,126,171,118,193,96,201,72,199,49,196,24,196,3,205,-7,227,-19,247,-42,254,-63,244,-74,222,-84,202,-105,190,-126,179,-139,159,-142,136,-143,111,-143,88,-142,63],[87,102,84,127,81,150,77,174,72,197,59,216,37,221,18,206,13,182,0,163,-23,157,-42,144,-47,121,-54,97,-73,85,-89,67,-88,44,-72,27,-49,22,-25,23,0,24,22,18,36,-1,43,-24,60,-40,83,-36,96,-17,96,8,95,31,92,55,90,78],[26,236,3,232,-22,227,-45,221,-66,211,-77,191,-79,166,-76,142,-75,119,-83,95,-103,83,-126,77,-143,62,-151,39,-146,16,-127,3,-103,3,-79,-1,-65,-20,-61,-43,-43,-60,-20,-63,1,-53,9,-31,9,-6,6,18,4,41,5,66,17,86,40,92,63,97,76,117,77,140,86,162,108,170,133,173,150,189,153,212,142,235,122,245,98,245,74,243,50,239],[-53,218,-75,207,-95,195,-111,178,-115,154,-115,131,-125,110,-146,98,-163,82,-164,59,-148,41,-125,38,-103,31,-90,10,-77,-9,-55,-16,-31,-17,-14,-32,0,-52,22,-61,43,-53,52,-31,48,-7,50,15,69,30,92,37,115,42,138,47,158,60,164,82,154,104,135,119,113,121,91,131,79,152,70,173,62,196,52,218,37,236,14,241,-9,235,-31,227],[-35,125,-53,109,-71,94,-89,77,-105,61,-115,39,-107,18,-85,11,-63,21,-42,29,-19,22,1,9,20,-5,41,-18,64,-20,83,-6,84,17,75,39,80,61,93,82,91,105,84,127,96,148,108,167,103,190,82,202,60,198,39,185,21,171,2,156,-16,141],[110,132,110,156,108,180,106,205,98,227,78,240,55,239,38,223,19,206,-3,199,-20,183,-30,162,-52,152,-76,150,-92,134,-92,111,-75,94,-51,86,-33,71,-27,48,-26,24,-26,1,-19,-23,0,-37,22,-32,35,-13,48,8,71,13,94,17,108,36,110,60,111,85,111,109],[-59,204,-82,208,-106,211,-130,208,-145,191,-142,168,-125,151,-109,132,-109,108,-114,85,-105,64,-83,53,-59,51,-35,49,-14,40,-4,19,-3,-5,9,-25,31,-34,53,-25,64,-4,81,14,104,15,128,13,147,27,151,50,139,71,121,86,114,108,117,132,123,155,129,179,131,202,119,223,96,228,76,214,59,196,37,191,13,192,-11,195,-35,199],[-70,114,-84,94,-97,75,-109,54,-119,33,-116,9,-99,-6,-76,-4,-56,9,-33,8,-10,0,11,8,26,27,46,40,68,37,92,36,110,51,117,73,108,94,92,112,93,136,99,158,89,179,70,192,48,204,26,212,4,207,-14,190,-28,172,-43,153,-57,134],[-135,106,-142,82,-148,60,-153,36,-154,13,-138,-5,-118,-16,-95,-26,-74,-33,-50,-39,-28,-33,-15,-13,-3,6,20,12,43,13,61,29,77,45,101,46,124,44,143,59,149,81,139,102,119,114,104,132,104,155,110,179,103,201,84,216,62,222,40,213,26,195,6,182,-17,185,-39,196,-59,207,-84,209,-101,195,-112,173,-120,151,-128,128],[-138,19,-138,-6,-139,-29,-134,-53,-119,-69,-95,-72,-77,-58,-66,-36,-47,-24,-23,-18,-6,-3,-2,21,7,42,29,51,53,51,77,49,100,50,121,61,130,82,135,106,137,129,135,154,123,173,101,181,80,191,69,212,55,230,31,233,14,218,3,197,-18,186,-40,176,-50,155,-64,135,-86,131,-110,129,-126,113,-132,90,-135,67,-136,42],[-68,52,-61,29,-54,6,-44,-16,-23,-28,-1,-19,8,3,12,27,30,42,50,55,57,78,53,102,63,124,81,140,89,162,80,184,58,192,34,190,15,204,-1,223,-24,228,-47,220,-68,208,-87,193,-95,171,-92,147,-87,122,-81,99,-74,76],[4,-3,28,0,51,3,75,7,99,11,121,17,140,31,146,53,135,74,113,82,91,88,78,108,66,129,44,136,24,147,14,168,0,187,-23,194,-42,181,-48,158,-52,135,-69,120,-89,106,-96,84,-103,61,-121,46,-136,27,-132,5,-114,-9,-90,-11,-67,-10,-42,-8,-19,-5],[39,211,17,203,-7,194,-27,183,-41,163,-42,139,-46,115,-63,99,-85,92,-110,87,-130,76,-138,53,-128,32,-107,22,-82,19,-62,7,-44,-11,-22,-16,1,-24,17,-42,39,-49,63,-43,80,-27,82,-3,74,20,68,44,71,67,86,85,96,107,98,131,115,148,135,160,145,181,145,206,133,226,109,231,85,226,61,219],[-20,16,1,4,23,-8,44,-18,67,-25,88,-16,97,6,88,27,71,45,63,67,70,90,82,111,95,131,108,150,116,173,112,196,92,209,69,209,52,192,40,171,19,160,-3,163,-26,155,-41,137,-63,128,-87,126,-105,112,-110,89,-99,68,-81,54,-61,41,-40,28],[19,182,-4,175,-26,168,-49,160,-70,150,-85,133,-88,109,-101,90,-122,81,-140,66,-145,43,-133,24,-111,17,-90,7,-75,-11,-55,-23,-32,-23,-15,-7,-10,16,4,34,25,45,41,61,45,84,49,108,65,125,87,133,110,137,132,145,148,162,149,185,134,202,111,205,87,200,64,194,42,188],[-89,63,-71,49,-51,34,-32,20,-13,6,7,-6,31,-11,52,-1,75,1,97,-9,117,-21,140,-28,161,-20,176,0,176,22,162,41,146,60,141,82,150,104,165,122,181,141,196,159,203,181,193,202,171,211,149,207,127,197,103,193,81,202,59,210,36,205,17,191,-4,182,-25,191,-47,203,-69,197,-86,182,-109,173,-130,183,-147,199,-169,207,-192,199,-203,179,-197,157,-180,138,-163,123,-145,108,-127,93,-107,78],[-16,210,-40,213,-64,215,-88,217,-111,213,-127,194,-128,171,-113,152,-91,142,-75,125,-76,101,-79,78,-65,59,-43,49,-30,31,-31,7,-30,-17,-12,-32,11,-31,29,-16,40,5,58,21,81,26,105,31,121,48,126,72,115,93,94,104,81,123,86,146,91,170,78,189,55,197,32,202,8,206],[79,157,60,173,42,188,23,203,3,217,-18,226,-41,218,-61,203,-83,196,-105,207,-127,214,-149,205,-163,186,-161,162,-147,144,-134,123,-138,99,-137,76,-125,54,-130,31,-143,12,-144,-12,-128,-30,-106,-32,-85,-19,-68,-2,-51,15,-32,30,-9,37,13,30,36,22,60,26,79,38,103,40,125,30,147,31,164,48,164,72,150,91,133,109,115,125,98,141],[32,165,16,185,2,203,-14,222,-32,238,-56,242,-76,231,-100,227,-122,234,-145,224,-157,203,-151,181,-149,157,-162,138,-174,116,-168,94,-146,82,-124,89,-103,101,-79,97,-63,80,-49,59,-35,41,-14,29,8,36,31,45,53,37,61,14,56,-10,58,-33,77,-48,99,-44,118,-27,133,-10,150,9,165,27,178,48,178,72,161,87,137,84,115,79,93,91,77,108,61,127,47,146],[30,-11,52,-21,74,-30,98,-37,120,-30,130,-9,125,15,107,31,88,46,79,68,83,92,80,115,61,130,40,141,32,163,38,186,38,210,21,227,-2,230,-24,221,-38,201,-59,191,-82,196,-105,191,-120,172,-124,148,-114,127,-93,117,-72,104,-65,82,-64,58,-54,36,-34,22,-13,11,8,-1],[129,65,143,84,157,103,171,124,182,145,179,167,165,186,141,194,121,182,102,169,79,174,58,184,34,178,16,163,-5,153,-27,159,-46,173,-64,191,-81,207,-103,217,-124,208,-133,185,-126,163,-115,142,-114,119,-125,98,-142,79,-158,62,-173,43,-184,23,-181,-2,-167,-20,-144,-24,-124,-11,-104,1,-80,-4,-58,-11,-37,-2,-19,13,4,14,23,-2,43,-14,66,-7,83,9,99,28,114,46],[-108,176,-119,155,-125,132,-115,111,-111,88,-115,65,-104,45,-89,25,-92,2,-95,-21,-81,-40,-58,-45,-38,-33,-17,-22,6,-26,28,-36,49,-46,72,-53,95,-53,113,-38,121,-16,109,5,89,17,67,25,46,36,34,56,39,79,47,101,38,123,28,144,35,166,49,185,59,206,53,229,32,238,8,231,-13,221,-37,223,-60,225,-81,215,-95,196],[-86,141,-106,128,-126,113,-144,98,-155,76,-145,56,-122,50,-99,55,-74,59,-53,50,-38,32,-15,24,6,34,29,42,49,32,60,10,78,-4,103,0,120,15,132,35,130,60,125,83,134,106,148,124,154,148,144,169,121,176,100,165,78,156,55,165,40,183,19,196,-4,192,-26,181,-46,168,-67,155],[-105,42,-120,22,-133,3,-145,-18,-146,-40,-130,-58,-108,-57,-87,-44,-64,-41,-42,-50,-18,-53,0,-40,16,-21,37,-14,59,-23,81,-25,101,-11,111,10,112,34,98,54,86,73,88,97,100,116,115,135,130,153,143,173,147,195,134,215,114,230,94,241,71,249,49,245,30,230,10,220,-13,228,-34,237,-56,229,-68,208,-72,185,-60,164,-49,144,-53,121,-64,101,-78,80,-91,62],[46,193,24,204,3,213,-20,222,-41,230,-66,232,-83,216,-95,196,-118,189,-141,190,-161,178,-166,156,-154,135,-137,117,-130,96,-130,71,-116,54,-94,42,-72,32,-54,17,-48,-6,-48,-29,-36,-50,-14,-55,6,-43,23,-25,45,-22,68,-30,90,-27,102,-7,92,15,73,28,51,38,30,49,15,68,17,90,36,104,60,103,81,95,105,88,128,85,150,93,160,115,151,136,131,150,111,161,89,172,68,183],[-97,137,-106,114,-114,92,-121,68,-120,45,-103,29,-81,20,-69,2,-73,-22,-70,-45,-52,-60,-28,-61,-5,-54,7,-34,18,-12,39,-2,63,-3,87,-4,109,6,120,25,114,48,94,60,71,68,58,87,60,111,55,134,37,149,16,161,2,180,4,204,2,228,-16,241,-39,240,-58,225,-69,204,-79,182,-89,159],[-100,154,-120,140,-139,127,-159,112,-177,98,-195,81,-202,59,-195,36,-177,22,-153,25,-130,34,-108,28,-89,12,-67,8,-42,9,-22,0,-6,-19,14,-30,37,-23,60,-14,81,-22,98,-40,121,-43,144,-37,163,-23,167,0,159,22,151,45,156,68,171,86,177,109,164,127,140,129,118,123,96,130,81,149,70,171,59,193,46,212,25,223,3,218,-19,206,-39,194,-60,181,-79,168],[-136,92,-152,73,-166,55,-182,35,-188,13,-179,-9,-156,-16,-135,-6,-114,8,-92,9,-68,2,-47,12,-30,30,-15,50,1,66,24,76,45,67,51,44,43,20,45,-2,62,-19,85,-22,104,-7,122,7,147,5,171,-1,191,9,202,31,195,52,176,68,155,81,139,98,138,122,144,144,134,166,117,182,97,197,75,209,53,206,36,188,16,176,-8,182,-32,189,-52,180,-71,163,-87,146,-104,128,-119,110]];
  function rng(s){return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function borne(v,a,b){return v<a?a:v>b?b:v}function ang(a){return Math.atan2(Math.sin(a),Math.cos(a))}
  X.rng=rng;X.borne=borne;X.ang=ang;

  /* ---------- le circuit : une courbe lisse coupée en NS morceaux de même longueur ---------- */
  var TC={};
  function piste(c,inv){var cle=c+(inv?'i':'');if(TC[cle])return TC[cle];var z=CIR[c],p=[],i,o=[];for(i=0;i<z.length;i+=2)p.push([z[i],z[i+1]]);if(inv)p=[p[0]].concat(p.slice(1).reverse());
    var n=p.length;function q(u,v){return ma(.001,Math.sqrt(hyp(u[0]-v[0],u[1]-v[1])))}
    for(i=0;i<n;i++){var a=p[(i+n-1)%n],b=p[i],d=p[(i+1)%n],e=p[(i+2)%n],t1=q(a,b),t2=t1+q(b,d),t3=t2+q(d,e);for(var k=0;k<40;k++){var t=t1+(t2-t1)*k/40,L=function(u,v,x,y){return [((y-t)*u[0]+(t-x)*v[0])/(y-x),((y-t)*u[1]+(t-x)*v[1])/(y-x)]},A=L(a,b,0,t1),B=L(b,d,t1,t2),C=L(d,e,t2,t3);o.push(L(L(A,B,0,t2),L(B,C,t1,t3),t1,t2))}}
    var m=o.length,l=[0];for(i=0;i<m;i++)l.push(l[i]+hyp(o[(i+1)%m][0]-o[i][0],o[(i+1)%m][1]-o[i][1]));var len=l[m],P=[],j=0;for(i=0;i<NS;i++){var s=len*i/NS;while(l[j+1]<s)j++;var f=(s-l[j])/(l[j+1]-l[j]),u=o[j],v=o[(j+1)%m];P.push({x:u[0]+(v[0]-u[0])*f,z:u[1]+(v[1]-u[1])*f})}
    var T=[],N=[],CO=[];for(i=0;i<NS;i++){u=P[(i+NS-1)%NS];v=P[(i+1)%NS];var dx=v.x-u.x,dz=v.z-u.z,h=hyp(dx,dz);T.push({x:dx/h,z:dz/h});N.push({x:-dz/h,z:dx/h})}
    /* courbure : + = la piste tourne vers la droite (côté +N) */
    for(i=0;i<NS;i++){u=T[(i+NS-8)%NS];v=T[(i+8)%NS];CO.push(Math.asin(borne(u.x*v.z-u.z*v.x,-1,1))/(len/NS*16))}
    return TC[cle]={P:P,T:T,N:N,C:CO,len:len,pas:len/NS}}
  X.piste=piste;

  /* ---------- les objets : poids selon la place (en tête … dernier) ---------- */
  var OB=X.OB={turbo:['Turbo',3,5,3],turbo3:['Triple turbo',0,3,5],fusee:['Fusée',1,5,5],huile:['Flaque d\'huile',5,2,0],bouclier:['Bouclier',4,3,1],eclair:['Éclair',0,.6,2],etoile:['Étoile',0,.7,3]};
  function tire(S,k){var n=S.K.filter(function(q){return !q.out}).length,r=n>1?(X.place(S,k)-1)/(n-1):.5,l=Object.keys(OB),t=0,w=l.map(function(o){var q=OB[o],a=r<.5?q[1]+(q[2]-q[1])*r*2:q[2]+(q[3]-q[2])*(r*2-1);if(S.R.mode==='ballons')a=o==='fusee'?6:o==='huile'?3:o==='bouclier'?3:o==='turbo'?2:0;if(n<2&&(o==='fusee'||o==='huile'||o==='eclair'))a=0;if(S.R.sansGros&&(o==='eclair'||o==='etoile'))a=0;t+=a;return a}),x=S.r()*t;for(var i=0;i<l.length;i++){x-=w[i];if(x<0)return l[i]}return 'turbo'}

  /* ---------- une course ---------- */
  var PIEGE={ville:'cone',nuit:'cone',desert:'herbe',neige:'glace',plage:'crabe',foret:'boue',volcan:'feu',canyon:'rocher',bonbon:'glace',espace:'feu'};
  X.neuf=function(R){var S={R:R,P:piste(R.c,R.inv),t:-3.6,K:[],r:rng(R.d||1),fini:false,ev:function(){},boites:[],pieces:[],plaques:[],rampes:[],pieges:[],huiles:[],fusees:[],arr:0,tours:R.tours||3,nr:0},P=S.P,i,q,a,r=rng((R.c+1)*77+(R.inv?5:0));
    function at(f,l){var k=((Math.round(f*NS))%NS+NS)%NS,p=P.P[k],n=P.N[k];return {i:k,x:p.x+n.x*l,z:p.z+n.z*l,h:Math.atan2(P.T[k].x,P.T[k].z),l:l}}S.at=at;
    /* les endroits calmes : on cherche des bouts droits pour les rampes, les plaques et les caisses */
    function droit(f,la){var b=f,bc=1e9;for(var d=-la;d<=la;d+=.008){var s=0,k0=Math.round((f+d)*NS);for(var j=-10;j<46;j+=4)s+=ab(P.C[((k0+j)%NS+NS)%NS]);if(s<bc){bc=s;b=f+d}}return b}
    var nb=R.objets===false?0:P.len>900?4:3;for(i=0;i<nb;i++){var fb=droit((i+.55)/nb,.05);for(q=-1.5;q<=1.5;q++){var b=at(fb,q*3.4);b.t=0;S.boites.push(b)}}
    var nr=P.len>850?2:1;S.fr=[];for(i=0;i<nr;i++){var fr=droit(nr>1?.28+i*.42:.45,.09),w=at(fr,0);w.w=3.6;S.rampes.push(w);S.fr.push(fr)}
    [.14,.36,.64,.88].forEach(function(f,j){var g=droit(f,.03);if(S.fr.some(function(a){return ab(a-g)<.035}))g+=.05;a=at(g,(j%2?1:-1)*3.6);S.plaques.push(a)});
    /* pièces : des files de 5 qui suivent la bonne trajectoire (beaucoup plus dans les courses aux pièces) */
    var gp=R.mode==='pieces'?15:6;for(i=0;i<gp;i++){var f0=(i+.3+r()*.3)/gp,l0=(r()-.5)*9,l1=borne(l0+(r()-.5)*7,-6,6);for(q=0;q<5;q++){var c=at(f0+q*4.2/P.len,l0+(l1-l0)*q/4);c.t=0;S.pieces.push(c)}}
    /* pièges du terrain */
    var g=PIEGE[R.deco]||'cone',np=Math.round((g==='cone'?5:g==='glace'||g==='boue'?5:3)*(.6+(R.dur||0)*.6));if(R.sansPieges)np=0;
    for(i=0;i<np;i++){var f=(i+.5)/np+.04;if(S.fr.some(function(a){return ab(a-f)<.05}))f+=.06;if(g==='cone')for(q=0;q<3;q++){a=at(f+q*4/P.len,(i%2?1:-1)*(W/2-1.6-q*.4));a.g=g;a.vol=0;S.pieges.push(a)}else{a=at(f,g==='glace'||g==='boue'?(i%3-1)*4.2:g==='feu'?(i%2?1:-1)*3.4:0);a.g=g;a.ph=i*2.3;a.r=g==='glace'?3.8:g==='boue'?3.2:g==='feu'?2.7:g==='rocher'?2.3:1.7;S.pieges.push(a)}}
    if(R.pluie)for(i=0;i<4;i++){a=at((i+.3)/4+.03,(i%2?1:-1)*3);a.g='flaque';a.r=3.4;S.pieges.push(a)}
    if(R.mode==='montre'){S.portes=[0,1,2,3].map(function(j){return at((j+1)/4,0)});S.pp=0;S.reste=R.lim;S.dist=0}
    if(R.mode==='elim')S.elT=R.elT||18;
    return S};
  X.kart=function(S,o){var i=S.K.length,ran=Math.floor(i/2),co=i%2?1:-1,a=S.at(-(9+ran*6.5)/S.P.len,co*3.3),P=S.P,t=P.T[a.i],k={i:i,n:'?',x:a.x,z:a.z,y:0,vy:0,h:Math.atan2(-t.x,-t.z),v:0,si:a.i,s:a.i-NS,lat:co*3.3,st:0,c:{},item:null,nbt:0,tir:0,turbo:0,tf:0,drift:0,dc:0,dn:0,tour:0,tourne:0,inv:0,boucl:0,etoile:0,lent:0,glisse:0,boue:0,pieces:0,bal:3,touches:0,fini:0,out:0,wrong:0,imm:0,sol:1,pts:0,combo:0,aspi:0,masse:1,
      ia:{voie:(S.r()-.5)*8,t:1+S.r()*3,ch:0,dr:0}};k.m=k.h;for(var q in o)k[q]=o[q];S.K.push(k);return k};
  /* place : les arrivés d'abord, puis le plus avancé */
  X.classe=function(S){var M=S.R.mode;return S.K.slice().sort(function(a,b){if(M==='ballons')return (b.out?-1:b.bal)-(a.out?-1:a.bal)||(a.out&&b.out?b.out-a.out:b.touches-a.touches)||a.i-b.i;if(M==='pieces')return b.tot-a.tot||b.s-a.s;if(M==='derive')return b.pts-a.pts;if(a.fini||b.fini)return (a.fini||1e9)-(b.fini||1e9);if(a.out||b.out)return (b.out||1e9)-(a.out||1e9);return b.s-a.s})};
  X.place=function(S,k){return X.classe(S).indexOf(k)+1};

  function situe(S,k,tout){var P=S.P,b=1e9,bi=k.si,o,i,p,d,la=tout?NS/2:36;for(o=-la;o<=la;o++){i=((k.si+o)%NS+NS)%NS;p=P.P[i];d=(p.x-k.x)*(p.x-k.x)+(p.z-k.z)*(p.z-k.z);if(d<b){b=d;bi=i}}
    var m=bi-k.si;if(m<-NS/2)m+=NS;else if(m>NS/2)m-=NS;k.s+=m;k.si=bi;p=P.P[bi];k.lat=(k.x-p.x)*P.N[bi].x+(k.z-p.z)*P.N[bi].z;return m}
  X.situe=situe;
  X.dernier=function(S,k){return S.K.every(function(q){return q===k||q.out||q.s>=k.s})};
  function dev(k,d,l){l=l||0;return {x:k.x-Math.sin(k.h)*d+Math.cos(k.h)*l,z:k.z-Math.cos(k.h)*d-Math.sin(k.h)*l}}X.dev=dev;
  function turbo(S,k,t,f){if(k.turbo<=0||f>k.tf)k.tf=f||1;k.turbo=ma(k.turbo,t)}

  /* un coup : toupie, moins de vitesse, on lâche des pièces ; rien si bouclier, étoile, ou touché il y a peu. Rend vrai si ça touche. */
  function touche(S,k,de,g){if(k.loin||k.out||k.fini||S.fini)return false;if(k.dieu||k.etoile>0||k.inv>0)return false;if(k.boucl>0){k.boucl=0;k.inv=.8;S.ev('pare',k);return false}
    k.tourne=g==='petit'?.7:1.05;k.tour0=k.tourne;k.inv=k.tourne+1.5;k.v*=g==='petit'?.5:.3;k.drift=0;k.dc=0;k.turbo=0;if(S.R.mode!=='pieces')k.pieces=ma(0,k.pieces-3);k.combo=0;
    if(S.R.mode==='ballons'&&g!=='piege'){k.bal--;if(de&&de!==k&&!de.loin)de.touches++;if(k.bal<=0){k.out=ma(.01,S.t);S.ev('out',k)}}S.ev('touche',k,de,g);return true}
  X.touche=touche;
  function sert(S,k){var it=k.item;if(!it||k.tir>0||k.out||k.fini||k.tourne>0||S.t<0)return;if(it==='turbo3'){k.nbt--;if(k.nbt<=0)k.item=null}else k.item=null;k.tirT=.35;
    if(it==='turbo'||it==='turbo3')turbo(S,k,1.15,1);else if(it==='bouclier')k.boucl=9;else if(it==='etoile'){k.etoile=6;k.lent=0}
    else if(it==='huile'){var b=dev(k,-2.8);X.pose(S,{x:b.x,z:b.z,de:k})}
    else if(it==='fusee'){var c=X.cible(S,k),f=dev(k,2.6);X.lance(S,{x:f.x,z:f.z,si:k.si,c:c,de:k,h:k.h})}
    else if(it==='eclair')S.K.forEach(function(q){if(q!==k&&!q.loin)X.foudre(S,q,k)});
    S.ev('objet',k,it)}
  X.sert=sert;
  X.foudre=function(S,q,de){if(q.out||q.fini||q.loin)return;if(q.dieu||q.etoile>0)return;if(q.boucl>0){q.boucl=0;S.ev('pare',q);return}q.lent=2.6;q.drift=0;q.turbo=0;S.ev('foudre',q,de)};
  X.pose=function(S,o){o.t=25;o.age=0;o.id=o.id||++S.nr;S.huiles.push(o);if(S.huiles.length>14)S.huiles.shift();return o};
  X.lance=function(S,o){o.t=5.5;o.age=0;o.id=o.id||++S.nr;S.fusees.push(o);return o};
  X.cible=function(S,k){var b=null,bd=NS*.55;S.K.forEach(function(q){if(q===k||q.out||q.fini)return;var d=((q.s-k.s)%NS+NS)%NS;if(S.R.mode!=='ballons'&&q.s<k.s)return;if(d>4&&d<bd){bd=d;b=q}});return b};

  /* ---------- le pilote robot ----------
     il vise un point devant lui, s'écarte des pièges, prend les caisses, dérape dans les grands virages. f = 0 débutant … 1 champion */
  function robot(S,k,dt){var P=S.P,ia=k.ia,f=k.f==null?.6:k.f,c=k.c,av=Math.round((9+k.v*.42)/P.pas),i=(k.si+av)%NS,co=P.C[(k.si+Math.round(20/P.pas))%NS],voie;
    ia.ch-=dt;if(ia.ch<=0){ia.ch=1.2+S.r()*2;ia.voie=(S.r()-.5)*(9-f*4)}
    voie=ia.voie*.5+borne(co*260,-5.2,5.2)*(.35+f*.6);
    /* ce qui est devant : caisses et pièces attirent, pièges repoussent */
    var pres=34,vise=null,vd=1e9;function dv(o){var d=(o.i-k.si+NS)%NS*P.pas;return d}
    if(!k.item&&k.tir<=0)S.boites.forEach(function(b){if(b.t>0)return;var d=dv(b);if(d>3&&d<pres+10){var e=ab(b.l-k.lat)+d*.02;if(e<vd){vd=e;vise=b.l}}});
    if(vise==null&&(S.R.mode==='pieces'||f>.4))S.pieces.forEach(function(b){if(b.t>0)return;var d=dv(b);if(d>3&&d<(S.R.mode==='pieces'?30:20)){var e=ab(b.l-k.lat)*1.4+d*.12;if(e<vd&&e<(S.R.mode==='pieces'?16:6)){vd=e;vise=b.l}}});
    if(vise==null&&f>.35)S.plaques.forEach(function(b){var d=dv(b);if(d>3&&d<40)vise=b.l});
    if(vise!=null)voie=vise;
    if(f>.15)S.pieges.forEach(function(h){if(h.g==='flaque'||h.vol>0)return;var d=(h.i-k.si+NS)%NS*P.pas;if(d<2||d>26)return;var l=h.lx==null?h.l:h.lx;if(h.g==='feu'&&!feu(S,h,d/ma(8,k.v)))return;var r=(h.r||1)+1.6;if(ab(voie-l)<r)voie=l+(voie>=l?r:-r);if(ab(voie)>W/2-1)voie=l-(voie>=l?r:-r)});
    if(f>.25)S.huiles.forEach(function(h){var d=hyp(h.x-k.x,h.z-k.z);if(d>20)return;var q=dev(k,0);var fx=-Math.sin(k.h),fz=-Math.cos(k.h);if((h.x-k.x)*fx+(h.z-k.z)*fz<1)return;if(h.l==null){var j=P.P[k.si];h.l=(h.x-j.x)*P.N[k.si].x+(h.z-j.z)*P.N[k.si].z}if(ab(voie-h.l)<2.6)voie=h.l+(voie>h.l?2.8:-2.8)});
    voie=borne(voie,-W/2+1.3,W/2-1.3);
    var p=P.P[i],n=P.N[i],want=Math.atan2(-(p.x+n.x*voie-k.x),-(p.z+n.z*voie-k.z)),e=ang(want-k.m);
    c.haut=1;c.bas=0;
    /* dérapage : le virage est long et marqué */
    if(!k.drift&&ia.te>0){ia.te-=dt;c.x=1;c.a=null;return c}
    if(!k.drift){c.x=0;if(f>.3&&k.sol&&k.v>20&&k.v<36&&ab(co)>1/58&&!S.rampes.some(function(r){return (r.i-k.si+NS)%NS*P.pas<34})&&ab(k.lat)<W/2-1&&k.tourne<=0&&(ia.nd=(ia.nd||0)-dt)<=0){var c2=P.C[(k.si+Math.round(36/P.pas))%NS];if(c2*co>0&&ab(c2)>1/80){c.x=1;c.g=co<0?1:0;c.d=co>0?1:0;ia.dr=0;ia.te=.45;c.a=null;return c}}}
    else{ia.te=0;ia.dr+=dt;var w=borne((e*3.2-k.drift*1.22)/.85,-1.15,1.15);c.a=w;c.g=c.d=0;c.x=1;var reste=ab(P.C[(k.si+Math.round(14/P.pas))%NS]);if(reste<1/110&&k.dc>.75||ia.dr>3.6||ab(e)>.9||ab(k.lat)>W/2-.6&&ia.dr>.3){c.x=0;ia.nd=.5+(1-f)*1.6}return c}
    c.a=borne(e*3.4,-1,1);c.g=c.d=0;
    return c}
  X.robot=robot;
  function robotObjet(S,k,dt){var ia=k.ia;if(!k.item||k.tir>0)return;ia.t-=dt;if(ia.t>0)return;var it=k.item,ok=true,f=k.f;
    if(it==='turbo'||it==='turbo3')ok=ab(S.P.C[(k.si+Math.round(16/S.P.pas))%NS])<1/70;if(it==='fusee')ok=!!X.cible(S,k);if(it==='huile')ok=S.K.some(function(q){var d=(k.s-q.s)*S.P.pas;return q!==k&&d>3&&d<22})||ia.t<-6;if(it==='bouclier')ok=S.fusees.some(function(m){return m.c===k})||ia.t<-5;
    if(ok||ia.t<-9){sert(S,k);ia.t=(1.2+S.r()*2.4)*(1.5-f*.7)}}

  function feu(S,h,de){return ((S.t+de+h.ph*1.3)%3.4+3.4)%3.4<1.5}X.feu=feu;

  /* ---------- la conduite ---------- */
  var V0=X.V0=30,VT=43,G=26;
  function roule(S,k,dt){var P=S.P,c=k.c,g=c.a!=null?c.a:(c.g?1:0)-(c.d?1:0);
    ['tirT','inv','boucl','etoile','lent','glisse','boue','plq','mur','choc'].forEach(function(q){if(k[q]>0)k[q]=ma(0,k[q]-dt)});
    var stop=S.t<0;if(k.tourne>0){k.tourne-=dt;g=0;k.drift=0;if(k.tourne<=0){k.tourne=0;k.m=k.h}}
    k.st+=(g-k.st)*mi(1,dt*(ab(g)>ab(k.st)?9:13));
    var hors=ab(k.lat)>W/2+1.2&&k.sol,vm=V0+mi(10,k.pieces)*.16;
    if(k.robot)vm*=k.fv||1;vm*=1-.085*k.st*k.st*(k.drift?.25:1);
    if(hors&&k.etoile<=0)vm*=k.turbo>0?.9:.56;if(k.boue>0&&k.etoile<=0)vm*=.6;if(k.lent>0)vm*=.58;if(k.etoile>0)vm*=1.2;
    if(k.aspi>.6)vm*=1.07;
    if(k.turbo>0){k.turbo-=dt;vm=ma(vm,(hors?30:VT)*(k.tf||1)*(k.robot?.5+.5*(k.fv||1):1)*(k.lent>0?.7:1))}
    if(!stop){if(k.sol){if(c.haut&&k.tourne<=0)k.v+=(k.v<vm?k.turbo>0?60:13+17*ma(0,1-k.v/vm):0)*dt;else if(c.bas&&k.tourne<=0)k.v-=(k.v>0?42:14)*dt;else k.v-=k.v*dt*.55+mi(k.v,1.5*dt);if(k.v>vm)k.v-=(k.v-vm)*mi(1,dt*(k.tourne>0?1:2.6))}k.v=ma(-9,k.v)}
    else k.v=0;
    /* petit saut, puis dérapage si on tourne ; on tient : étincelles bleues, orange, violettes */
    if(c.x&&!k.x0&&k.sol&&!stop&&k.tourne<=0){if(k.v>12){k.vy=3.4;k.sol=0;k.saut=1}k.arme=1}if(!c.x)k.arme=0;
    if(k.arme&&!k.drift&&c.x&&k.sol&&k.v>14&&ab(k.st)>.25&&k.tourne<=0){k.drift=k.st>0?1:-1;k.dc=0;k.dn=0;S.ev('drift',k)}
    if(k.drift){if(!c.x||k.v<10||hors&&ab(k.lat)>W/2+3.4){var n=k.dn;if(n&&!hors){turbo(S,k,[0,.65,1.15,1.8][n],1);S.ev('miniturbo',k,n)}k.drift=0;k.dc=0;k.dn=0;k.arme=0}
      else if(k.sol){k.dc+=dt*(1+.55*k.st*k.drift);var nn=k.dc>2.7?3:k.dc>1.5?2:k.dc>.65?1:0;if(nn>k.dn){k.dn=nn;S.ev('etincelle',k,nn)}}}
    k.x0=c.x;
    var adh=k.glisse>0&&k.etoile<=0?1.5:k.drift?4.2:S.R.pluie?8:12,vr=mi(1,ab(k.v)/9)*(1-.16*mi(1,ab(k.v)/43)),tr=(k.drift?k.drift*1.22+k.st*.85:k.st*1.95)*vr*(k.v<0?-1:1);if(!k.sol)tr*=.55;if(k.glisse>0&&k.etoile<=0)tr*=.8;
    if(k.tourne<=0)k.h+=tr*dt;k.m+=ang(k.h-k.m)*mi(1,dt*adh);k.h=ang(k.h);k.m=ang(k.m);
    k.x-=Math.sin(k.m)*k.v*dt;k.z-=Math.cos(k.m)*k.v*dt;
    /* en l'air */
    if(!k.sol){k.vy-=G*dt;k.y+=k.vy*dt;k.air=(k.air||0)+dt;if(k.y<=0){k.y=0;k.vy=0;k.sol=1;if(k.air>.55){S.ev('pose',k);if(k.figure){turbo(S,k,.85,1);S.ev('figure',k)}}k.figure=0;k.air=0;k.saut=0}else if(c.x&&!k.fx&&k.air>.08&&!k.saut&&!k.figure){k.figure=1;S.ev('vrille',k)}}k.fx=c.x;
    var s0=k.si;situe(S,k);
    S.rampes.forEach(function(r){var d=((r.i-s0)%NS+NS)%NS,e=((k.si-s0)%NS+NS)%NS;if(k.sol&&e<80&&d<=e&&e>0&&ab(k.lat)<r.w+.5&&k.v>10){k.vy=6.4+k.v*.12;k.sol=0;k.y=.75;k.air=0;k.figure=0;k.saut=0;k.fx=c.x;S.ev('rampe',k)}});
    /* la barrière : on glisse le long, on ne perd que la part de vitesse qui tape dedans */
    var lim=W/2+3.6;if(ab(k.lat)>lim){var N=P.N[k.si],sg=k.lat>0?1:-1,x=k.lat-sg*lim;k.x-=N.x*x;k.z-=N.z*x;k.lat=sg*lim;var sv=k.v<0?-1:1,dedans=(-Math.sin(k.m)*N.x-Math.cos(k.m)*N.z)*sg*sv;if(dedans>0){var T=P.T[k.si],av=(-Math.sin(k.m)*T.x-Math.cos(k.m)*T.z)*sv>=0?1:-1,al=Math.atan2(-T.x*av*sv+N.x*sg*.1*sv,-T.z*av*sv+N.z*sg*.1*sv);if(!(k.mur>0)){if(dedans>.25)S.ev('mur',k,dedans);k.mur=.4}k.v*=1-mi(.45,dedans*dedans*.9);k.m=al;if(k.tourne<=0)k.h+=ang(al-k.h)*mi(1,dt*14);if(dedans>.35)k.drift=0}}
    /* aspiration derrière un autre kart */
    var as=false;if(k.v>20)S.K.forEach(function(q){if(q===k||q.out)return;var d=(q.s-k.s)*P.pas;if(d>3&&d<15&&ab(q.lat-k.lat)<1.6)as=true});k.aspi=as?mi(1.4,k.aspi+dt):ma(0,k.aspi-dt*2);
    /* mauvais sens, et remise en piste si on est coincé */
    var fd=-Math.sin(k.h)*P.T[k.si].x-Math.cos(k.h)*P.T[k.si].z;k.wrong=fd<-.35&&ab(k.v)>2&&k.tourne<=0?k.wrong+dt:0;
    if(!stop&&c.haut&&k.tourne<=0&&ab(k.v)<4)k.imm+=dt;else k.imm=ma(0,k.imm-dt*2);if(k.imm>1.6||k.wrong>5&&k.robot)X.remet(S,k);
    return tr}
  X.remet=function(S,k){var p=S.P.P[k.si],t=S.P.T[k.si],n=S.P.N[k.si],l=borne(k.lat,-3,3);k.x=p.x+n.x*l;k.z=p.z+n.z*l;k.lat=l;k.h=k.m=Math.atan2(-t.x,-t.z);k.v=ma(8,k.v);k.y=1.6;k.vy=0;k.sol=0;k.saut=1;k.air=0;k.imm=0;k.wrong=0;k.drift=0;k.tourne=0;k.inv=1.2;S.ev('remet',k)};

  /* ---------- une petite étape (1/60 s au plus) ---------- */
  function etape(S,dt){var K=S.K,R=S.R,P=S.P,av=S.t,i,j;S.t+=dt;if(av<0&&Math.ceil(-av)!==Math.ceil(-S.t)&&S.t<.02)S.ev('compte',null,S.t>=0?0:Math.ceil(-S.t));
    /* le robot s'adapte un peu au joueur : il attend s'il est loin devant, il pousse s'il est loin derrière */
    var ref=null;K.forEach(function(k){if(k.hum&&!k.out&&(ref===null||k.s>ref))ref=k.s});
    K.forEach(function(k){if(k.loin||k.out)return;
      if(S.t<0&&!k.robot){if(k.c.haut){if(k.dep==null&&S.t>-1.25)k.dep=S.t}else k.dep=null}
      if(av<0&&S.t>=0){if(k.robot?S.r()<(k.f||0)*.8-.1:k.dep!=null){turbo(S,k,k.robot?.6:.95,1);k.v=12;if(!k.robot)S.ev('depart',k)}}
      if(k.robot||k.fini||S.fini){if(k.robot){var b=.855+.135*(k.f||0);if(ref!==null&&!k.sansElas){var ec=(ref-k.s)*P.pas;b*=1+borne(ec/900,-.10+.05*k.f,.045+.03*k.f)}k.fv=b}robot(S,k,dt);if(k.fini&&!k.robot){k.c.x=0;k.v=mi(k.v,20)}if(k.robot&&!k.fini)robotObjet(S,k,dt)}
      else if(k.c.obj){k.c.obj=0;sert(S,k)}
      
      roule(S,k,dt);
      if(k.tir>0){k.tir-=dt;if(k.tir<=0){k.item=tire(S,k);k.nbt=k.item==='turbo3'?3:0;k.tir=0;S.ev('recu',k,k.item)}}
      if(S.fini)return;
      /* caisses, pièces, plaques */
      if(k.y<1.6&&!k.fini){S.boites.forEach(function(b,i){if(b.t>0||k.y>1.6)return;if(hyp(k.x-b.x,k.z-b.z)<2.1){b.t=3;S.ev('boite',k,i);if(!k.item&&k.tir<=0)k.tir=.9}});
        S.pieces.forEach(function(b,i){if(b.t>0)return;if(hyp(k.x-b.x,k.z-b.z)<1.9){b.t=R.mode==='pieces'?16:9;k.pieces=mi(R.mode==='pieces'?999:10,k.pieces+1);k.tot=(k.tot||0)+1;S.ev('piece',k,i)}})}
      if(k.sol)S.plaques.forEach(function(b){if(hyp(k.x-b.x,k.z-b.z)<2.8&&!(k.plq>0)){k.plq=.8;turbo(S,k,.85,1);S.ev('plaque',k)}});
      if(R.mode==='derive'&&k.drift&&S.t>0&&k.sol){var q=ab(ang(k.h-k.m));k.combo+=dt;k.pts+=dt*k.v*(.6+q*2.2)*(1+mi(2,k.combo*.35))}else if(R.mode==='derive'&&k.sol){k.calme=(k.calme||0)+dt;if(k.calme>1.1){k.combo=0}}if(k.drift)k.calme=0;
      /* ligne d'arrivée */
      var tr=Math.floor(k.s/NS);if(tr>k.tour){k.tour=tr;k.tl=S.t-(k.t0||0);k.t0=S.t;S.ev('tour',k,tr)}
      if((R.mode==='course'||R.mode==='duel'||R.mode==='chrono')&&!k.fini&&k.s>=S.tours*NS){k.fini=S.t;k.pl=++S.arr;S.ev('arrive',k)}});
    /* les karts se poussent */
    for(i=0;i<K.length;i++)for(j=i+1;j<K.length;j++){var a=K[i],b=K[j];if(a.out||b.out||a.loin&&b.loin||ab(a.y-b.y)>1.2)continue;var dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz);if(d<2.35&&d>.001){dx/=d;dz/=d;var po=2.35-d,ma1=a.loin?0:b.loin?1:b.masse/(a.masse+b.masse);a.x-=dx*po*ma1;a.z-=dz*po*ma1;if(!b.loin){b.x+=dx*po*(1-ma1);b.z+=dz*po*(1-ma1)}
        if(a.etoile>0&&b.etoile<=0)touche(S,b,a,'choc');else if(b.etoile>0&&a.etoile<=0)touche(S,a,b,'choc');
        /* la part de vitesse qui va l'un vers l'autre est partagée */
        var va=-(Math.sin(a.m)*dx+Math.cos(a.m)*dz)*a.v,vb=-(Math.sin(b.m)*dx+Math.cos(b.m)*dz)*b.v,r=va-vb;if(r>1){if(!a.loin)a.v=ma(4,a.v-r*.28*(a.masse>1.2?.3:1));if(!b.loin)b.v=mi(b.v+r*.2,44);if(!(a.choc>0)){a.choc=.5;S.ev('choc',a,b,r)}}}}
    /* pièges */
    S.pieges.forEach(function(h){if(h.g==='cone'){if(h.vol>0){h.vol-=dt;h.vy-=24*dt;h.px+=h.vx*dt;h.pz+=h.vz*dt;h.py=ma(0,h.py+h.vy*dt)}else{h.px=h.x;h.pz=h.z;h.py=0;K.forEach(function(k){if(h.vol>0||k.out||k.y>1)return;if(hyp(k.x-h.x,k.z-h.z)<1.35){h.vol=7;h.vx=-Math.sin(k.m)*ma(9,k.v)*.9;h.vz=-Math.cos(k.m)*ma(9,k.v)*.9;h.vy=8;if(!k.loin&&k.etoile<=0)k.v*=.88;S.ev('cone',k)}})}return}
      var la=null;if(h.g==='herbe')la=Math.sin(S.t*.6+h.ph)*(W/2+3);else if(h.g==='crabe')la=Math.sin(S.t*.75+h.ph)*(W/2-1.6);else if(h.g==='rocher'){var sp=W+20;la=((S.t*6+h.ph*9)%sp+sp)%sp-sp/2}
      if(la!=null){h.lx=la;var p=P.P[h.i],n=P.N[h.i];h.px=p.x+n.x*la;h.pz=p.z+n.z*la}else{h.px=h.x;h.pz=h.z}
      K.forEach(function(k){if(k.loin||k.out||k.y>1.1)return;if(hyp(k.x-h.px,k.z-h.pz)>=h.r+(la!=null||h.g==='feu'?.4:0))return;if(h.g==='glace'||h.g==='flaque'){k.glisse=ma(k.glisse,h.g==='glace'?.7:.4)}else if(h.g==='boue')k.boue=.3;else if(h.g==='feu'){if(feu(S,h,0))touche(S,k,null,'piege')}else if(h.g==='herbe'){if(k.inv<=0&&k.etoile<=0){k.v*=.62;k.inv=.9;S.ev('cone',k)}}else touche(S,k,null,'piege')})});
    S.boites.concat(S.pieces).forEach(function(b){if(b.t>0)b.t-=dt});
    S.huiles=S.huiles.filter(function(h){h.t-=dt;h.age+=dt;K.forEach(function(k){if(k.out||h.t<=0||k.y>.9||h.de===k&&h.age<.7)return;if(hyp(k.x-h.x,k.z-h.z)<1.9){if(k.loin)return;h.t=0;touche(S,k,h.de,'petit');S.ev('huile-',k,h.id)}});return h.t>0});
    /* fusées : elles suivent la piste puis foncent sur leur cible */
    S.fusees=S.fusees.filter(function(m){m.t-=dt;m.age+=dt;var c=m.c;if(c&&(c.out||c.fini))c=m.c=null;var l=(m.si+Math.round(9/P.pas))%NS,p=P.P[l],tx=p.x,tz=p.z;if(c){var d=((c.si-m.si)%NS+NS)%NS*P.pas;if(d<26||d>P.len-8){tx=c.x;tz=c.z}}var w=Math.atan2(-(tx-m.x),-(tz-m.z));m.h+=borne(ang(w-m.h),-dt*7,dt*7);m.x-=Math.sin(m.h)*52*dt;m.z-=Math.cos(m.h)*52*dt;
      var b=1e9,bi=m.si;for(var o=-4;o<=12;o++){var q=(m.si+o+NS)%NS,pp=P.P[q],e=(pp.x-m.x)*(pp.x-m.x)+(pp.z-m.z)*(pp.z-m.z);if(e<b){b=e;bi=q}}m.si=bi;if(b>(W/2+5)*(W/2+5))m.t=0;
      K.forEach(function(k){if(k.out||m.t<=0||k===m.de&&m.age<1.2||k.y>1.6)return;if(hyp(k.x-m.x,k.z-m.z)<2){if(k.loin)return;m.t=0;touche(S,k,m.de,'fusee');S.ev('boum',k,m.id,m)}});
      if(m.t<=0&&!m.mort){m.mort=1;S.ev('pschit',null,m)}return m.t>0});
    if(S.fini||S.t<=0)return;
    /* règles de chaque mode */
    var moi=K.filter(function(k){return k.hum}),viv=K.filter(function(k){return !k.out});
    if(R.mode==='elim'&&!S.net){S.elT-=dt;if(S.elT<=0&&viv.length>1){S.elT=R.elN||13;var de=viv.slice().sort(function(a,b){return a.s-b.s})[0];de.out=S.t;S.ev('out',de);if(viv.length===2||moi.every(function(k){return k.out}))fin(S)}}
    if(R.mode==='ballons'&&!S.net){if(viv.length<2||S.t>=R.lim||moi.length&&moi.every(function(k){return k.out}))fin(S)}
    if(R.mode==='pieces'&&!S.net){if(R.but&&moi.some(function(k){return k.tot>=R.but})||S.t>=R.lim)fin(S)}
    if(R.mode==='derive'&&S.t>=R.lim)fin(S);
    if(R.mode==='chrono'&&R.lim&&S.t>=R.lim&&!moi[0].fini)fin(S);
    if(R.mode==='montre'){S.reste-=dt;var k0=moi[0]||K[0];S.dist=ma(S.dist,Math.round(k0.s*P.pas));var np=Math.floor(k0.s/(NS/4));if(np>S.pp&&k0.s>0){S.pp=np;var ga=ma(R.gmin||4,R.gain-np*(R.perd||.16));S.reste+=ga;S.ev('porte',k0,ga)}if(S.reste<=0){S.reste=0;fin(S)}}
    if((R.mode==='course'||R.mode==='duel'||R.mode==='chrono')&&!S.net&&moi.length&&moi.every(function(k){return k.fini}))fin(S)}
  function fin(S){if(S.fini)return;S.fini=true;S.tf=S.t;S.ev('fin')}X.fin=fin;
  X.pas=function(S,dt){dt=mi(.1,dt);var n=ma(1,Math.ceil(dt*60-.01));for(var i=0;i<n;i++)etape(S,dt/n)};

  /* ---------- le parcours : 20 terrains × 6 niveaux ----------
     chaque terrain : nom, décor, ambiance (voir kart-monde.js), champion [nom, son kart], piège qui change, pluie */
  X.TER=[{n:'Centre-ville',d:'ville',a:'jour',b:['Gaspard','muscle']},{n:'Plage',d:'plage',a:'jour',b:['Coralie','requin']},{n:'Forêt',d:'foret',a:'jour',b:['Sylvain','rallye']},{n:'Désert',d:'desert',a:'jour',b:['Samir','buggy']},{n:'Montagne enneigée',d:'neige',a:'jour',b:['Blanche','traineau']},
    {n:'Ville de nuit',d:'nuit',a:'nuit',b:['Nox','formule']},{n:'Canyon',d:'canyon',a:'jour',b:['Billy','toro']},{n:'Pays des bonbons',d:'bonbon',a:'jour',b:['Praline','banane']},{n:'Plage au coucher du soleil',d:'plage',a:'soir',b:['Marin','requin']},{n:'Forêt d\'automne',d:'foret',a:'automne',b:['Rousseau','rallye']},
    {n:'Volcan',d:'volcan',a:'jour',b:['Braise','stallone']},{n:'Désert étoilé',d:'desert',a:'etoiles',b:['Zahra','mirage']},{n:'Nuit polaire',d:'neige',a:'aurore',b:['Aurore','traineau']},{n:'Ville sous l\'orage',d:'ville',a:'orage',b:['Tonnerre','muscle'],pl:1},{n:'Canyon au crépuscule',d:'canyon',a:'soir',b:['Cactus','toro']},
    {n:'Bonbons au clair de lune',d:'bonbon',a:'lune',b:['Réglisse','banane']},{n:'Forêt hantée',d:'foret',a:'hantee',b:['Spectre','formule']},{n:'Mer orageuse',d:'plage',a:'orage',b:['Tempête','requin'],pl:1},{n:'Volcan en éruption',d:'volcan',a:'eruption',b:['Magma','stallone']},{n:'Voie lactée',d:'espace',a:'espace',b:['Galaxie','soucoupe']}];
  X.NT=X.TER.length;X.NN=X.NT*6;
  X.niveau=function(n){n=borne(n|0,1,X.NN);var t=Math.floor((n-1)/6),j=(n-1)%6,T=X.TER[t],q=(n-1)/(X.NN-1),c=t*3+(j<2?0:j<4?1:j===4?2:0),inv=j===5,L=piste(c,inv).len,R={n:n,t:t,j:j,c:c,inv:inv,deco:T.d,pluie:T.pl,dur:q,d:n*37+5,f:.04+q*.54,nb:t<1?5:t<3?6:8,tours:2};
    if(t<1)R.sansGros=1;
    if(j===0||j===2)R.mode='course';
    else if(j===4){R.mode='course';R.tours=L>820?2:3;R.f+=.04}
    else if(j===5){R.mode='duel';R.nb=2;R.tours=2;R.f=mi(.9,R.f+.1)}
    else if(j===1){if(t%2){R.mode='pieces';R.nb=1;R.objets=false;R.lim=45;R.but=Math.round(50+q*20);R.et=[1,.75,.5]}
      else{R.mode='chrono';R.nb=1;R.objets=false;var v=30+q*3.4;R.lim=Math.round(L*2/v+4);R.et=[.9,.95,1]}}
    else{var m=['elim','derive','ballons'][t%3];R.mode=m;if(m==='elim'){R.nb=t<1?5:6;R.elT=18;R.elN=12}else if(m==='ballons'){R.nb=t<3?4:6;R.lim=90}else{R.nb=1;R.objets=false;R.sansPieges=1;R.lim=60;R.but=Math.round((480+q*320)/10)*10;R.et=[1,.7,.4]}}
    return R};
  /* étoiles d'une partie de parcours finie (0 = perdu) */
  X.etoiles=function(S){var R=S.R,k=S.K[0],p=X.place(S,k),x;if(R.mode==='course'||R.mode==='elim'||R.mode==='ballons')return p<4?4-p:0;if(R.mode==='duel'){if(p>1)return 0;x=(k.s-S.K[1].s)/NS*S.P.len;return x>60?3:x>22?2:1}
    if(R.mode==='chrono')return !k.fini?0:k.fini<=R.lim*R.et[0]?3:k.fini<=R.lim*R.et[1]?2:1;x=R.mode==='pieces'?k.tot||0:k.pts;return x>=R.but*R.et[0]?3:x>=R.but*R.et[1]?2:x>=R.but*R.et[2]?1:0};
  return X})();
