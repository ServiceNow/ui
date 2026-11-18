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
                        id: '1fc51d78112d49f497ee2e23adf258a5'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--104d4815'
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
                        table: 'sys_ux_lib_asset'
                        id: '59c1c81992104892b176098af2b3a872'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--104d4815.js.map'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6970957c6c6c49e49b486a8d768cc73f'
                        key: {
                            application_file: 'b799b109969f47d395d1674ec2178c86'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6bf197cdf8f245bf81f93827496a8162'
                        key: {
                            application_file: '59c1c81992104892b176098af2b3a872'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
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
                        id: 'b2ca422451684dadb6d342cd2b30866c'
                        key: {
                            application_file: 'e43d6ab7b2324653bb9b4c0a100125cf'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b744ef73c9bb4988b968140bd681e9fa'
                        key: {
                            application_file: '1fc51d78112d49f497ee2e23adf258a5'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'b799b109969f47d395d1674ec2178c86'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--97653226'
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
                        table: 'sn_glider_source_artifact'
                        id: 'e3ffed77dc604f8aa72f6692d7d69740'
                        key: {
                            name: 'x_snc_nsu_show_now.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e43d6ab7b2324653bb9b4c0a100125cf'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--97653226.js.map'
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
                ]
            }
        }
    }
}
