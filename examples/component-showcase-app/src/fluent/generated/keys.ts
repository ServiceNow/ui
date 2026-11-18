import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '7adf734e602149a591bb4a486b7767fb'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'a67b3668234c4f2ca08d104b9343362c'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '13e896ff083149b19ca104e42c836878'
                        key: {
                            application_file: '7d41dba1d6364771bc3bdf2ec278df01'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '18b00f9c705240a284d8e0b8f91a97a8'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--7f5890ee'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '304cd13094184a1b91c04b3f6b4a3194'
                        key: {
                            application_file: 'f4a94caa0bf84c798fac2d659979d37a'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '41645e99b243450cb2a9c4edf0a68949'
                        key: {
                            application_file: '18b00f9c705240a284d8e0b8f91a97a8'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '5c6afe032891449da4bfa1ef6016921a'
                        key: {
                            application_file: '93eec9121d0048cfab18b475cbb68858'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '74e1e2e35e87431eb6d55add7d31d3ce'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--06b6a5f7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '78145f3549d846859df0175db5755be1'
                        key: {
                            name: 'x_snc_nsu_show/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '78352163e23245c089b477b7d07f4fd2'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--7f5890ee.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7d41dba1d6364771bc3bdf2ec278df01'
                        key: {
                            name: 'x_snc_nsu_show/main.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '93eec9121d0048cfab18b475cbb68858'
                        key: {
                            name: 'x_snc_nsu_show/vendor-@radix-ui-react-icons--75e8e7ed.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '9b121a57d525436f9f57311e60687820'
                        key: {
                            application_file: 'ed71bba6add1427785dd8009953dd5cb'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a727b15ef0fa47a6aa4f989a477e351a'
                        key: {
                            application_file: '78352163e23245c089b477b7d07f4fd2'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'ab36a1d372934b319fc8ac784b7661bf'
                        key: {
                            name: 'x_snc_nsu_show/index.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'b89a7c52bced4cbdad8c1b4157217299'
                        key: {
                            name: 'x_snc_nsu_show/main'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c7b158f36694497785f66bcb4f35e075'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--06b6a5f7.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'e3ffed77dc604f8aa72f6692d7d69740'
                        key: {
                            name: 'x_snc_nsu_show_now.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'ec8c6c1250a8496b97a6d0205570c71e'
                        key: {
                            application_file: '74e1e2e35e87431eb6d55add7d31d3ce'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'ed71bba6add1427785dd8009953dd5cb'
                        key: {
                            name: 'x_snc_nsu_show/vendor-@radix-ui-react-icons--75e8e7ed'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'f4a94caa0bf84c798fac2d659979d37a'
                        key: {
                            endpoint: 'x_snc_nsu_show_now.do'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'fb8d164dd9b34585b2b510be445c2a09'
                        key: {
                            application_file: 'b89a7c52bced4cbdad8c1b4157217299'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'fd59e40268aa4b1abdf7d226d5832015'
                        key: {
                            application_file: 'c7b158f36694497785f66bcb4f35e075'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                ]
            }
        }
    }
}
