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
                        table: 'sys_ux_lib_asset'
                        id: '02e025fa3bf94eee8de15db8013d91a9'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--60011df1.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '04ab63ffe4454dcbab8339ba24729ca5'
                        key: {
                            application_file: '02e025fa3bf94eee8de15db8013d91a9'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '27e31cce8dde44a58d3c23f2e57d3188'
                        key: {
                            application_file: 'b2546708771d4634b0ace029f03f85cd'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
                        id: '517b453cea06452bbe6050b7154fc5f7'
                        key: {
                            application_file: 'cbdb9b73d916486a9b38aa205c34dc91'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '565290e943c947f2ba6d5c7f25ae3711'
                        key: {
                            application_file: 'e737dc3c50574dcc8d70965584525d6b'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
                        id: 'b2546708771d4634b0ace029f03f85cd'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--96e4e8c2.js.map'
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
                        id: 'd9ccdfb613624e5f8a98c852c57762d2'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--96e4e8c2'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e737dc3c50574dcc8d70965584525d6b'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--60011df1'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'fd9a7c8391c44252a638e6097e6a0db5'
                        key: {
                            application_file: 'd9ccdfb613624e5f8a98c852c57762d2'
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
