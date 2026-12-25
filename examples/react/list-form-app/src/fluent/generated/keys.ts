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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '0953b0b5687f4caaa8344743ccad27ef'
                        key: {
                            application_file: '3ec06cf0b03b4bce9c293316ca048f10'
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
                        deleted: true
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
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_lf/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '3ec06cf0b03b4bce9c293316ca048f10'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--1e331555.js.map'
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
                        deleted: true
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
                        deleted: true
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
                        id: '76d7d771fbd442688d468c333921f481'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--1e331555'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '7f1e07bb6dc54b47aed705159be7ada2'
                        key: {
                            application_file: '76d7d771fbd442688d468c333921f481'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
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
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--c76be82a.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a478b9262927477a8f985ce59fefb25f'
                        deleted: true
                        key: {
                            application_file: '9c72eaa41db44541aa6e782a07e72a1f'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'aba5ad13feea4c71b4f24ee832f12b0d'
                        deleted: true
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
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_lf/vendor-lodash--47834a34.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c2b4ee0eab264da8887d0073685fde94'
                        deleted: true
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
                        deleted: true
                        key: {
                            application_file: '26547374d79c47418ecd4c0560f9c012'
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
