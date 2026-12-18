const FindDotaHudElementInLS = (id) => dotaLoadingScreen.FindChildTraverse(id);

const dotaLoadingScreen = (() => {
	let panel = $.GetContextPanel();
	while (panel) {
		if (panel.id === "LoadingScreen") return panel;
		panel = panel.GetParent();
	}
})();