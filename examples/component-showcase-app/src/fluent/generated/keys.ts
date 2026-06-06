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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '304cd13094184a1b91c04b3f6b4a3194'
                        key: {
                            application_file: 'f4a94caa0bf84c798fac2d659979d37a'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '317f4908a47741428e065239f1b0f56d'
                        key: {
                            application_file: '9c300ebc7ea94a28b20fb968934810ed'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '32b02f25ad404469a8bea4311c9ab913'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--ede3d3b2.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '43048ccd2c5949f283296fe8be902301'
                        key: {
                            application_file: '32b02f25ad404469a8bea4311c9ab913'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '62c20107cb4348d6bc46e3ad4d9613e0'
                        key: {
                            application_file: 'e50b0f97134c4550af2888663969196e'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '854566bfb5874c3e860b12512883a30a'
                        key: {
                            application_file: 'ab07739974a74685b3185ac757542b44'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '974d558361ce40baa2f988acc913fcbc'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--8ea8888c.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '9c300ebc7ea94a28b20fb968934810ed'
                        key: {
                            name: 'x_snc_nsu_show/vendor-@radix-ui-react-icons--9d60a08d'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'ab07739974a74685b3185ac757542b44'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--8ea8888c'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'c115fa981c9742de90425484f03c01d5'
                        key: {
                            application_file: '974d558361ce40baa2f988acc913fcbc'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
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
                        id: 'e50b0f97134c4550af2888663969196e'
                        key: {
                            name: 'x_snc_nsu_show/vendor-@radix-ui-react-icons--9d60a08d.js.map'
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
                        id: 'f68538c530ef4b30bb3aa456cc12a149'
                        key: {
                            application_file: 'f9d9e89137154110ab928759cb5ad6b1'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f9d9e89137154110ab928759cb5ad6b1'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--ede3d3b2'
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
