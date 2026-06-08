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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '471edd7e9f7748108ce71e3e3ef7ec1d'
                        key: {
                            application_file: 'dd8619181465400ebdadbe9ee2be97d0'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
                        id: '58ed1ac0c1da4e1a86737c2e91eaf295'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--a3d57096'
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
                        id: '750c7ef90be5410e9627b01477e29d6f'
                        key: {
                            application_file: '901c297e2c274dd6a086da87c5b8566c'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '9a9aa3154b6747f68e732960671c2d93'
                        key: {
                            application_file: 'fdf2bee6a61e4a0c9cb544e6b0968c80'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
                        id: 'b2106873bbf742529ecc772afcd287b4'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--0afca503.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b6fc5745405643679a55800b4a6c3084'
                        key: {
                            application_file: '58ed1ac0c1da4e1a86737c2e91eaf295'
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
                        table: 'sys_ui_page'
                        id: 'cbdb9b73d916486a9b38aa205c34dc91'
                        key: {
                            endpoint: 'x_snc_nsu_lf_now.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'dd8619181465400ebdadbe9ee2be97d0'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--a3d57096.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'eacc6a1188d34ceebc7d28ffad9f4f92'
                        key: {
                            application_file: 'b2106873bbf742529ecc772afcd287b4'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'fdf2bee6a61e4a0c9cb544e6b0968c80'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--0afca503'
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
