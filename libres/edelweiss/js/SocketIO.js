/* Pixel Pause : le serveur multijoueur d'origine n'existe plus, on garde un module vide
   pour que le jeu solo marche sans erreur. */
function SocketIO() {
	return {
		joinGame: function() {},
		onPlayerUpdates: function() {},
		onPlayerDisconnects: function() {}
	};
}
