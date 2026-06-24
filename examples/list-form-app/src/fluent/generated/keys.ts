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
                        id: '0f70d7df5d784d4eaf4736f9397fba1b'
                        key: {
                            application_file: '177aed0241954a4b8bf63a0d9e3e5380'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '177aed0241954a4b8bf63a0d9e3e5380'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--147ab1ac.js.map'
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
                        id: '48f6939732734a2d9a55da8ae9032543'
                        deleted: false
                        key: {
                            name: 'x_snc_nsu_lf/index2'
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
                        id: '5c0af88e23eb468eaeae5bc7c90ffa3d'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--147ab1ac'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '5d64241f2822458ea0658197a474102f'
                        key: {
                            application_file: '7385bb7bf97147d681c4437cfa6cfac6'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '5f55c5beecf24acc95350dfca2f35d2d'
                        key: {
                            application_file: '7c74fe110b3f4b7bbdc594a3a1b8b337'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '5fc9746c5dc048a1b1ef1e12ff46bbc8'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--ddecf6ea.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7385bb7bf97147d681c4437cfa6cfac6'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--920b1a4e'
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
                        table: 'sys_ux_lib_asset'
                        id: '7b6209d539e541cf95d9c6646dfad924'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--920b1a4e.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7c74fe110b3f4b7bbdc594a3a1b8b337'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--ddecf6ea'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a2b0b5d33ac34323a9e2b911fafe10d0'
                        key: {
                            application_file: '5c0af88e23eb468eaeae5bc7c90ffa3d'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
                        id: 'c03f84527e294cf2a2345d815c55dffc'
                        deleted: false
                        key: {
                            name: 'x_snc_nsu_lf/index2.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'c1bcd8f94ee14475a804a44caaae766d'
                        key: {
                            application_file: '7b6209d539e541cf95d9c6646dfad924'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'ca09f7010ba649d38e195eb07283157f'
                        key: {
                            application_file: '5fc9746c5dc048a1b1ef1e12ff46bbc8'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
