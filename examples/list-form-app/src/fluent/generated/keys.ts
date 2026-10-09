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
                    'node_modules/@servicenow/nui-react/dist/NowList.css': {
                        table: 'sys_ux_theme_asset'
                        id: '0338b9a0e9ad4569b13cc4c6207b263a'
                    }
                    'node_modules/@servicenow/nui-react/dist/NowListFilters.css': {
                        table: 'sys_ux_theme_asset'
                        id: '8402f0463cf94e49b2517793abcbab86'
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
                        id: '265cf49dd93c4c5d90ad10eef0cf1591'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--bb9b2c57.js.map'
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
                        id: '44a3a593e3b740a689e5332606bef531'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--c1fbb820'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '4edad564cae744b9b2b54d0e01c170ae'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-@radix-ui-react-icons--bb9b2c57'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '4ee7683fb6e74ac2bd354609f6dcf5fd'
                        key: {
                            application_file: '44a3a593e3b740a689e5332606bef531'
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
                        id: '61c55b932b454fc9bf740ce77e903dcc'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--004ce6f6.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7081808a877346c1bbb88258c755334c'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-dom--c1fbb820.js.map'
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
                        id: '9a43ba81f20d48188ba406974a888e9d'
                        key: {
                            application_file: '61c55b932b454fc9bf740ce77e903dcc'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'aaa15562a4044298b61ec9bb16b9cf8c'
                        key: {
                            application_file: 'b6327cf5a8f14f0896e47c15dc21b43c'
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
                        id: 'b6327cf5a8f14f0896e47c15dc21b43c'
                        key: {
                            name: 'x_snc_nsu_lf/vendor-react-router--004ce6f6'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b8e8ab09ba724d94a94a9bf30bd6402f'
                        key: {
                            application_file: '7081808a877346c1bbb88258c755334c'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'ce23cd461e7e453fabd9be4b7dd21925'
                        key: {
                            application_file: '265cf49dd93c4c5d90ad10eef0cf1591'
                            source_artifact: 'ff9b922701de4ec187f8edb356db9b28'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'dbc50642d074429c97194a03572db468'
                        key: {
                            application_file: '4edad564cae744b9b2b54d0e01c170ae'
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
