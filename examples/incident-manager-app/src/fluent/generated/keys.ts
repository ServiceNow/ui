import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '35221c0a26304aad93097d16ac3955a7'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '98433b0422b4451095f0add3bcc74ae6'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '129d1eb55707429d86d8678d16fb0401'
                        key: {
                            application_file: '7ee3b1b56f044cfb81411c6ecb1deb43'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '2f6f91e41b394146b4cb46bca54d0655'
                        key: {
                            application_file: 'ca2c126074ed4a378a13b615f53589b3'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '43b2b9864c9545759810f8a938dd3fd0'
                        key: {
                            application_file: '733423560e2840de9458c29b3144bde0'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '57187f92e7bc40e6825aab3956933e20'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--985ed910'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6698817ef99b416189e08f00a457a959'
                        key: {
                            application_file: '57187f92e7bc40e6825aab3956933e20'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '72679bf62ae74725a694c0b6d9d19d18'
                        key: {
                            application_file: '807197ad42ac4829a5048208ad642377'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '733423560e2840de9458c29b3144bde0'
                        key: {
                            name: 'sn_incident_manage/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7ee3b1b56f044cfb81411c6ecb1deb43'
                        key: {
                            name: 'sn_incident_manage/main.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '807197ad42ac4829a5048208ad642377'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--850a1d00'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '82f8be395fba4491816d8546e1f6ad23'
                        key: {
                            application_file: 'f46f5b8cac4046d79fa34ccead24ac8c'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '931e629485fb4f459e3383ea6f755de1'
                        key: {
                            application_file: 'a2fc58138fe24484a225df7d1f10dbc8'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a2fc58138fe24484a225df7d1f10dbc8'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--850a1d00.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'af6a2d9eb40c4d959a5c79cf279d3e88'
                        key: {
                            name: 'sn_incident_manage/index.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'bfb0c5c1dc4e4456b162f409ccd89ec7'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--985ed910.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'c12a6c2ba1c6434197b858f64ad90422'
                        key: {
                            application_file: 'd20c4ae7e3df4a268bd13bdfa9514b18'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'ca2c126074ed4a378a13b615f53589b3'
                        key: {
                            endpoint: 'sn_incident_manage_incident_manager.do'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'cedc6429438f40c38f3c4afa947cca18'
                        key: {
                            application_file: 'bfb0c5c1dc4e4456b162f409ccd89ec7'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd20c4ae7e3df4a268bd13bdfa9514b18'
                        key: {
                            name: 'sn_incident_manage/vendor-lodash--3b5a3103.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'e7af19d42b664cf6a9a54f4f970247ca'
                        key: {
                            name: 'sn_incident_manage_incident_manager.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e9752d8b29e24220a0bde44bfab46fb3'
                        key: {
                            name: 'sn_incident_manage/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f46f5b8cac4046d79fa34ccead24ac8c'
                        key: {
                            name: 'sn_incident_manage/main'
                        }
                    },
                ]
            }
        }
    }
}
