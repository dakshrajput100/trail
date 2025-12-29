sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
		"sap/m/MessageBox",
], (Controller,JSONModel,MessageBox) => {
    "use strict";

    return Controller.extend("trail.project1.controller.View1", {
        onInit() {
           
            	var oViewModel = new JSONModel({});

				this.getView().setModel(oViewModel, "worklistView");
                this._getCallSuperintendent()
        },
        	_getCallSuperintendent: function () {
				var that = this,
					oViewModel = that.getView().getModel('worklistView'),
					oBusyIndicator = new sap.m.BusyDialog();
				oBusyIndicator.open();
				that.getOwnerComponent().getModel()
					.read('/IncidentDetails', {
						success: function (sResponse) {
							// if (sResponse.results.length > 0) {
							for (var i in sResponse.results) {
								sResponse.results[i].edit = true;
								sResponse.results[i].addedit = true;
								sResponse.results[i].vstatus = true;
							}
							oViewModel.setProperty('/aHR', sResponse.results.sort((a, b) => b.PK_ID - a.PK_ID));
							// }
							oBusyIndicator.close();
						}.bind(this),
						error: function (eResponse) {
							var errorText = $('<a>').html(eResponse.responseText)[0].textContent;
							// this._exceptionHandling("/dBLEDb4bxKwjzupn", JSON.stringify({}), errorText, 0);
							oBusyIndicator.close();
						}.bind(this),
						// error: function (eResponse) {
						// 	oBusyIndicator.close();
						// }
					});
			},
            	OnPressAddColumn: function () {
				var worklistView = this.getView().getModel("worklistView");
				var oHR = worklistView.getProperty("/aHR") || [];
				if (oHR.length > 0) {
					if (oHR[0].addedit === false)
						sap.m.MessageToast.show("you cant add more");
					else {
						var newEmployee = {
							edit: true,
							addedit: false,
							vstatus: false,
							PK_ID: "0"

						};
						oHR.unshift(newEmployee);
						worklistView.setProperty("/aHR", oHR);
						worklistView.setProperty("/eFieldName_Editable", false);
					}
				} else {
					var newEmployee = {
						vstatus: false,
						edit: false,
						addedit: false,
						PK_ID: "0"
					};
					oHR.unshift(newEmployee);
					worklistView.setProperty("/aHR", oHR);
					worklistView.setProperty("/eFieldName_Editable", false);
				}
			},
            	onPressRoleEdit: function (oEvent) {
				this.Object = structuredClone(oEvent.getSource().getBindingContext("worklistView").getObject());
				var sPath = oEvent.getSource().getBindingContext("worklistView").getPath();
				this.getView().getModel("worklistView").setProperty(sPath + "/addedit", false);
				this.getView().getModel("worklistView").setProperty(sPath + "/edit", false);
				this.getView().getModel("worklistView").setProperty("/eFieldName_Editable", false);
			},
            	onPressHRCancel: function (oEvent) {
				var sPath = oEvent.getSource().getBindingContext("worklistView").getPath();
				this.getView().getModel("worklistView").setProperty(sPath , this.Object)
				// this.getModel("worklistView").setProperty(sPath + "/edit", true);
				this.getView().getModel("worklistView").setProperty("/eFieldName_Editable", true);
			},
            	OnPressDeleteBidLOCK: function (oEvent, array) {
				var worklistView = this.getView().getModel("worklistView");
				var aEmployees = worklistView.getProperty("/" + array);
				var sPath = oEvent.getSource().getParent().getBindingContext("worklistView").getPath();
				var iIndex = parseInt(sPath.split("/").pop());
				aEmployees.splice(iIndex, 1);
				worklistView.setProperty("/" + array, aEmployees);
				worklistView.setProperty("/eFieldName_Editable", true);

			},
				onPressPostRole: function (oEvent, Role) {
				var that = this,
					oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle(),
					worklistView = that.getView().getModel("worklistView"),
					sUrl = that.getOwnerComponent().getModel().sServiceUrl,
					oHANAModel = new sap.ui.model.odata.ODataModel(sUrl, true),
					aBatchChanges = [],
				
					// sessionuser = worklistView.getProperty("/sessionuser"),
					HR = oEvent.getSource().getBindingContext("worklistView").getObject() || {},
					sPath = oEvent.getSource().getBindingContext("worklistView").getPath();

			

				if (!HR.NAME ||  !HR.ID) return sap.m.MessageToast.show(oResourceBundle.getText("Please Fill all data"));

				// HR.ISDEL = (typeof HR.ISDEL === "undefined" || HR.ISDEL === 0 || HR.CSTUS.toUpperCase() === "ACTIVE") ? 0 : 1;

				that.getOwnerComponent().getModel().setUseBatch(true);
				sap.m.MessageBox.confirm(
					(typeof HR.CSTUS == "undefined") ?
					oResourceBundle.getText("Are you sure you want to save?") :
					oResourceBundle.getText("Are you sure you want to update"),

					{
						title: "Confirm",
						actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
						onClose: function (oAction) {
							if (oAction === sap.m.MessageBox.Action.YES) {
								var oBusyDialogue = new sap.m.BusyDialog();
								oBusyDialogue.open();
								var oTempPayload = {
									"Employee": [{
										"PK_ID": parseInt(HR.PK_ID || 0),
										"NAME": HR.NAME || "",
										"ID": HR.ID || "",
										
									}]
								};
								var oNewPayload = {
									// "ZY4FZ3G2TWDI1ETU": '0',
									"XkXwXp4nCf5azs0U":  JSON.stringify(oTempPayload)
								};
								// oHANAModel.setHeaders(that._getHeaders);
								aBatchChanges.push(oHANAModel.createBatchOperation("/insertIncident", "POST", oNewPayload));
								oHANAModel.addBatchChangeOperations(aBatchChanges);
								oHANAModel.submitBatch(function (data) {
									if (data.__batchResponses[0].__changeResponses !== undefined) {
										sap.m.MessageBox.success(

											(typeof HR.PK_ID == "undefined") ?
											oResourceBundle.getText("Record added successfully") :

											oResourceBundle.getText("Record updated successfully"),
											// HR.vstatus === false ? "AddSuccessfully" :
											// HR.CSTUS === "Inactive" ? oResourceBundle.getText("InactiveSuccessfully") :
											// oResourceBundle.getText("ActiveSuccessfully")
											{
												onClose: function () {
													worklistView.setProperty(sPath + "/edit", true);
													worklistView.setProperty(sPath + "/addedit", true);
													worklistView.setProperty(sPath + "/vstatus", true);
													worklistView.setProperty("/eFieldName_Editable", true);
													// // that._getCallRoleAccess();
													// Role === "DM" ? that._getCallDM() :
													// 	Role === "AC" ? that._getCallAC() :
													// 	Role === "CC" ? that._getCallCC() :
													// 	Role === "Superintendent" ? that._getCallSuperintendent() :
													// 	Role === "Supervisor" ? that._getCallSupervisor() :
													// 	Role === "Admin" ? that._getCallUnionAdmin() :
													// 	Role === "EM" ? that._getCallEmployeeRole() :
													// 	Role === "DS" ? that._getCallDelicateSuper() :

													// 	null;
													// that._getCallRoleAccess();
													that.getOwnerComponent().getModel().refresh();
													oBusyDialogue.close();
												}
											}
										);
									} else {
										oBusyDialogue.close();
										var errorText = JSON.parse(data.__batchResponses[0].response.body).error.message.value;
										that._exceptionHandling("/Wb1U8UMVfeyAcGmr", JSON.stringify(oTempPayload), errorText, HR.PK_ID);

									}
								}, function (err) {
									sap.m.MessageBox.error(oResourceBundle.getText("errorText"));
									oBusyDialogue.close();
								});
							} else if (oAction === sap.m.MessageBox.Action.NO) {
								var oBusyDialogue = new sap.m.BusyDialog({});
								oBusyDialogue.close();
							}
						}
					});
			},
				onChangeNumMax: function (oEvent) {
			var maxLength = oEvent.getSource().getMaxLength();
			var inputValue = oEvent.getSource().getValue().trimStart();
			oEvent.getSource().setValue(inputValue);
			if (inputValue.length >= maxLength) {
				sap.m.MessageToast.show("Max Length " + maxLength + " Characters.");
			}

			if (inputValue !== "") {
				oEvent.getSource().setValueState("None");
			}

			var phone = oEvent.getParameter('value').trimStart();
			var phoneRegex = /.*[a-zA-Z].*/;

			if (phone.length > 0) {
				if (phoneRegex.test(phone)) {
					// Reset the value if non-numeric characters are found
					oEvent.getSource().setValue("");
					sap.m.MessageToast.show("Please enter the number only");
					return;
				}
			}
		},
	onChangeTextMax: function (oEvent) {
    var oInput = oEvent.getSource();
    var maxLength = oInput.getMaxLength();
    var inputValue = oInput.getValue().trimStart();

    // Regex to allow only alphabets and space
    var textRegex = /^[a-zA-Z\s]*$/;

    // Check if input has invalid characters
    if (!textRegex.test(inputValue)) {
        oInput.setValue(""); // Clear invalid input
        sap.m.MessageToast.show("Please enter alphabets only");
        return;
    }

    // Enforce max length
    if (inputValue.length >= maxLength) {
        sap.m.MessageToast.show("Max Length " + maxLength + " Characters.");
    }

    // Reset value state if input is valid
    if (inputValue !== "") {
        oInput.setValueState("None");
    }

    // Update the trimmed value
    oInput.setValue(inputValue);
}

    });
});