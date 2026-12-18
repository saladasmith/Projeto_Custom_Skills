(function () {
    "use strict";
    [
        "file://{resources}/scripts/custom_game/util.js",
        "file://{resources}/layout/custom_game/scripts/mouseclicks.js",
        "file://{resources}/layout/custom_game/scripts/vector_targeting.js",
        "file://{resources}/layout/custom_game/scripts/manifest_scripts.js",
        "file://{resources}/layout/custom_game/scripts/modifier_ping.js"
    ].forEach(function (path) {
        try { $.IncludeScript(path); }
        catch (error) { $.Msg("[CustomSkills] Could not load existing helper: " + path + " " + error); }
    });
})();
