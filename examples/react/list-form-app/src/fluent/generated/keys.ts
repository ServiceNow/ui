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
                    'node_modules/@servicenow/ui-react/dist/NowListFilters.css': {
                        table: 'sys_ux_theme_asset'
                        id: 'bd269c7280194e30a0b942ec741881f8'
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
                        id: '1d309b3f0e1e4a73b2e9033369060106'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--055a1702.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '26547374d79c47418ecd4c0560f9c012'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-lodash--47834a34'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '2b211d63c952465fa554e57a46754b6d'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--f468b637'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '517b453cea06452bbe6050b7154fc5f7'
                        key: {
                            application_file: 'cbdb9b73d916486a9b38aa205c34dc91'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '54330edd2c81406dac5100341b8998a5'
                        key: {
                            application_file: 'fff1c761b4114e848359db0933e8fb94'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '636f16bbd0984c38ac740b895196b9c4'
                        key: {
                            application_file: 'aba5ad13feea4c71b4f24ee832f12b0d'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '65dad0d3507948cc85e7699eda5cc242'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--055a1702'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '663e24c7e5a0404b9dd7cface4b25fc2'
                        key: {
                            application_file: 'be07b1353b6d4ad88852a9b15b9460d5'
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
                        id: '78efb63c55bf43d89e0a2fc4635668c3'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_lf/vendor-lodash--06b6a5f7.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '7f448b8e08e94fca97a57101cfa54ad0'
                        key: {
                            application_file: '2b211d63c952465fa554e57a46754b6d'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '864e3aee6e404eaab3960b0d90e55c75'
                        deleted: true
                        key: {
                            application_file: 'a5d85c35e6f948ed8e9f1fb99b1910a6'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '881a81ed26e64568a4715e3d3b057d90'
                        key: {
                            application_file: '1d309b3f0e1e4a73b2e9033369060106'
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
                        id: '9c72eaa41db44541aa6e782a07e72a1f'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--c76be82a.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a478b9262927477a8f985ce59fefb25f'
                        key: {
                            application_file: '9c72eaa41db44541aa6e782a07e72a1f'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a5d85c35e6f948ed8e9f1fb99b1910a6'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_lf/vendor-lodash--06b6a5f7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a70e701d447d454782384f57033dc7d3'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--f96f998f.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'aba5ad13feea4c71b4f24ee832f12b0d'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--c76be82a'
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
                        id: 'be07b1353b6d4ad88852a9b15b9460d5'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-lodash--47834a34.js.map'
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
                        id: 'ce4cf39151e446709e54676e367209d2'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--f96f998f'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'da38a1932de64a5793f546c9dbfe72d7'
                        deleted: true
                        key: {
                            application_file: 'a70e701d447d454782384f57033dc7d3'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'dcfe6f2baf1947fc839133efc38a2fc9'
                        deleted: true
                        key: {
                            application_file: '78efb63c55bf43d89e0a2fc4635668c3'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e6765243f7324d4d8f4d1efd248b8216'
                        key: {
                            application_file: '65dad0d3507948cc85e7699eda5cc242'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e9d44e70b8e143f0b201f55ce956a108'
                        key: {
                            application_file: '26547374d79c47418ecd4c0560f9c012'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'f8f8904e337642889884b2b613ce5d79'
                        deleted: true
                        key: {
                            application_file: 'ce4cf39151e446709e54676e367209d2'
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
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'fff1c761b4114e848359db0933e8fb94'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--f468b637.js.map'
                        }
                    },
                ]
            }
        }
    }
}
