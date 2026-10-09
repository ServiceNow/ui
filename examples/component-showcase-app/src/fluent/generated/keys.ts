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
                    'node_modules/@servicenow/nui-react/dist/NowList.css': {
                        table: 'sys_ux_theme_asset'
                        id: 'd9226331f6924ae3bdba3735cb65ad29'
                    }
                    'node_modules/@servicenow/nui-react/dist/NowListFilters.css': {
                        table: 'sys_ux_theme_asset'
                        id: '4b4f39dbe4c04620be6eabc0097e1370'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'a67b3668234c4f2ca08d104b9343362c'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '0584bab707ca48d984911e22c8e6b29a'
                        key: {
                            application_file: '6040abbab3f94308b96c70b0c353b1d8'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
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
                        table: 'sys_ux_lib_asset'
                        id: '34aaaad38e114d0094d298d80c417b04'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '35511b4dbf3f4c84bb9c9bf29fdd47b0'
                        key: {
                            name: 'x_snc_nsu_show/vendor-@radix-ui-react-icons--5bf7b02c'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '6040abbab3f94308b96c70b0c353b1d8'
                        key: {
                            name: 'x_snc_nsu_show/vendor-@radix-ui-react-icons--5bf7b02c.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '60f0b66be6d147609f57bde0d899204d'
                        key: {
                            name: 'x_snc_nsu_show/vendor-lodash--3b5a3103.js.map'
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
                        id: '7815c68ca6ac4600b7e594b5ef5a618b'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--c0c01dd7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '7a2f28c40bbc42e5b786a1e593149b04'
                        key: {
                            application_file: '35511b4dbf3f4c84bb9c9bf29fdd47b0'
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
                        id: '98e84649b8df41ec836b08c837b6c1e7'
                        key: {
                            application_file: '34aaaad38e114d0094d298d80c417b04'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a767743011484c38b57d24520817b840'
                        key: {
                            application_file: 'd220ae0eab4a4913804a4205161c35ea'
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
                        id: 'd220ae0eab4a4913804a4205161c35ea'
                        key: {
                            name: 'x_snc_nsu_show/vendor-react-dom--c0c01dd7.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e20ee19abe134638a2f81c98124967ca'
                        key: {
                            application_file: '7815c68ca6ac4600b7e594b5ef5a618b'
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
                        table: 'sys_ui_page'
                        id: 'f4a94caa0bf84c798fac2d659979d37a'
                        key: {
                            endpoint: 'x_snc_nsu_show_now.do'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'f9daca7342e94a53aa3aa229ca5f060b'
                        key: {
                            application_file: '60f0b66be6d147609f57bde0d899204d'
                            source_artifact: 'e3ffed77dc604f8aa72f6692d7d69740'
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
