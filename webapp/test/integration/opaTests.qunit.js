/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["trail/project1/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
