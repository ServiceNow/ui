import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '33cc109c11e24fd0b8248ce45f7c8d9d'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'b78c59f794a64621bf9a7976a48d7163'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '0000ba2bb91142de8da609c8869beae9'
                        key: {
                            application_file: 'ae5a81de0c404d98a5387ee05986a48c'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '075e6935520948858e5fe1d6b5bd2692'
                        key: {
                            application_file: '64e1a444d7e847c4bbc3f11449922133'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '1b200941379d437fbbda8fa8b131eac0'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--1959d008'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '29529cb235a548a8a2c86f8c1f5bc8ba'
                        key: {
                            application_file: '8e932932b70043c6ae9941d062911ea9'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '2be9fa157ef5447589ba790eecbfde1a'
                        key: {
                            application_file: '48765b6d450c4fa996637bea3eeca366'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '30e4bacc0e104cfaadece05758aa58d1'
                        key: {
                            name: 'x_snc_nsu_lf/routes.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '33d7628318d84eea80ca6d483907620b'
                        key: {
                            application_file: '43413e3780804159add1811cda7f1240'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '3a78d026940b4bc39c594584f60d373b'
                        key: {
                            name: 'x_snc_nsu_lf/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '43413e3780804159add1811cda7f1240'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-lodash--3b5a3103.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '48765b6d450c4fa996637bea3eeca366'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--043c9382'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '517b453cea06452bbe6050b7154fc5f7'
                        key: {
                            application_file: 'cbdb9b73d916486a9b38aa205c34dc91'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '519c92812e92482ab80d8294b88a18d8'
                        key: {
                            name: 'x_snc_nsu_lf/styled-routes.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '64e1a444d7e847c4bbc3f11449922133'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--049b4b35'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '750c7ef90be5410e9627b01477e29d6f'
                        key: {
                            application_file: '901c297e2c274dd6a086da87c5b8566c'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '751982fcc6574055a2be1317190f54fe'
                        key: {
                            name: 'x_snc_nsu_lf/daisy-routes.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '881134fab4fb4987baad73b630cb209e'
                        key: {
                            application_file: 'a4d978d793bb4e13952bd2fcd05f4051'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '8e932932b70043c6ae9941d062911ea9'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--1959d008.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '901c297e2c274dd6a086da87c5b8566c'
                        key: {
                            name: 'x_snc_nsu_lf/main'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '902476eb1bde4eb795925c80e0e76377'
                        key: {
                            name: 'x_snc_nsu_lf/styled-routes'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a306824f03df4608b3f010bd3649c712'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a4d978d793bb4e13952bd2fcd05f4051'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--049b4b35.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a70cbf95c50c490f97eff8efefee50f4'
                        key: {
                            application_file: 'a306824f03df4608b3f010bd3649c712'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'ae5a81de0c404d98a5387ee05986a48c'
                        key: {
                            name: 'x_snc_nsu_lf/main.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'b4505c200f594f65a15cadd795c641c0'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--043c9382.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b63f42a9a9034aaa88a2186407dd8907'
                        key: {
                            application_file: 'b4505c200f594f65a15cadd795c641c0'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c2b4ee0eab264da8887d0073685fde94'
                        key: {
                            name: 'x_snc_nsu_lf/index.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c84ce6080b0b4920b95eee342d977727'
                        key: {
                            name: 'x_snc_nsu_lf/routes'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'cbdb9b73d916486a9b38aa205c34dc91'
                        key: {
                            endpoint: 'x_snc_nsu_lf_now.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd3f8706581d84cd48f3e0414a2378d0a'
                        key: {
                            name: 'x_snc_nsu_lf/daisy-routes'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'd460146d1d764e0981f7e93a2947e43e'
                        key: {
                            application_file: '1b200941379d437fbbda8fa8b131eac0'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'ff9b922701de4ec187f8edb356db9b28'
                        key: {
                            name: 'x_snc_nsu_lf_now.do - BYOUI Files'
                        }
                    },
                ]
            }
        }
    }
}
