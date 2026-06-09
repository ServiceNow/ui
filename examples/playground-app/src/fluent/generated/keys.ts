import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '57038627f5cc4d0ab1fd847bb1964268'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '981dc6373c92436086706e285d51342f'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact'
                        id: '000c0c9bdd3a4540aec0278aef5e05bf'
                        key: {
                            name: 'x_snc_nsu_play_now.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0495dd6df88545f3b0308f0d304d4d6c'
                        key: {
                            name: 'x_snc_nsu_play/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '0ea939ee5df64d55b222253551dc91fc'
                        key: {
                            application_file: '399180087da542928e9c2f4e478fec83'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '17df0b48c8564d31904c090fe6c730d0'
                        key: {
                            application_file: 'a1f1a132ffb34971b855c4e0ecc284ec'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '27b39bd57fa74176b02d8b7768c329d2'
                        key: {
                            name: 'x_snc_nsu_play/main.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '399180087da542928e9c2f4e478fec83'
                        key: {
                            name: 'x_snc_nsu_play/vendor-@radix-ui-react-icons--da6dc626'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '4f40db7a6d0d4be8b9c510c7dcc47160'
                        key: {
                            name: 'x_snc_nsu_play/vendor-@babel-standalone--54d3e74b'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '672c1433be544fc3a575a8b2ac11e436'
                        key: {
                            name: 'x_snc_nsu_play/main'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6cc52994c2374b8dbb8a461433495ea1'
                        key: {
                            application_file: '6eedc491aac840d5a9f1c3ab110e08b2'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6e87e6955b6849a8855aaddf298d0d98'
                        key: {
                            application_file: '7883e8d75564488c8657c3531680371c'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '6eedc491aac840d5a9f1c3ab110e08b2'
                        key: {
                            name: 'x_snc_nsu_play/vendor-react-dom--985ed910.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7883e8d75564488c8657c3531680371c'
                        key: {
                            name: 'x_snc_nsu_play/vendor-react-dom--985ed910'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '9b43772c6fca49e3877e501fb131f80b'
                        key: {
                            name: 'x_snc_nsu_play/vendor-@radix-ui-react-icons--da6dc626.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a03d88431eb84a3b91fd2f9052bbc5a4'
                        key: {
                            application_file: '4f40db7a6d0d4be8b9c510c7dcc47160'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'a0aa59312a784f8db183a3fa0266799a'
                        key: {
                            endpoint: 'x_snc_nsu_play_now.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a1f1a132ffb34971b855c4e0ecc284ec'
                        key: {
                            name: 'x_snc_nsu_play/vendor-@babel-standalone--54d3e74b.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a87b00cb19ae4483aa7231a6cce3e50e'
                        key: {
                            application_file: 'a0aa59312a784f8db183a3fa0266799a'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b94eca4696254c94a38b59497f920f80'
                        key: {
                            application_file: '9b43772c6fca49e3877e501fb131f80b'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c4af694d7541422ba491d4ebfeb26a28'
                        key: {
                            name: 'x_snc_nsu_play/index'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'd3b3124b57f147b9aa9e0963a5d0a0c8'
                        key: {
                            application_file: '27b39bd57fa74176b02d8b7768c329d2'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'dd82057f881d440695df47504639839e'
                        key: {
                            application_file: '672c1433be544fc3a575a8b2ac11e436'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'ed83bedf952a4288b0733e7d996592e3'
                        key: {
                            application_file: 'ff477c52a98144f3a386be4f07a12428'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'edbfdd2d89a649d18b6ae3b02fe63233'
                        key: {
                            name: 'x_snc_nsu_play/index.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'fcbdd41018e742499fc4309bc1d3672d'
                        key: {
                            application_file: '0495dd6df88545f3b0308f0d304d4d6c'
                            source_artifact: '000c0c9bdd3a4540aec0278aef5e05bf'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'ff477c52a98144f3a386be4f07a12428'
                        key: {
                            name: 'x_snc_nsu_play/vendor-lodash--3b5a3103.js.map'
                        }
                    },
                ]
            }
        }
    }
}
