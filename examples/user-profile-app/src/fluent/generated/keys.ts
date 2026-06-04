import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '426d181efe47492a9eb1ba64e32b98e2'
                    }
                    'node_modules/@radix-ui/themes/styles.css': {
                        table: 'sys_ux_theme_asset'
                        id: '6c28c07b13644af8bf10cd36157dbe66'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'fb7033e63b164f58b6bc8874ac25d522'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '08d18889489448c29523bcef9db9f414'
                        deleted: true
                        key: {
                            application_file: '606075827f014d07a755ecd9e9af0f26'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0bf0a37293ac475387b29f26ad711eee'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--e1ac4045'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '193573b5903543f4b86e85dd2a2d803a'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--003b9c7e.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '1e67f7a3e2304c04af0212820fd25a38'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--1be5e29d'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '2ceb6d44c0214d79bbabcb763d22e19e'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-themes--0e461cb4'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '503abdf5edf64d98acf6cefa99380726'
                        key: {
                            application_file: 'a8b83933b6174516adff83535e9460e7'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '606075827f014d07a755ecd9e9af0f26'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--003b9c7e'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6e317229ba9b4548af9f9bfc819eb0e0'
                        key: {
                            application_file: '2ceb6d44c0214d79bbabcb763d22e19e'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '726a4291b7f34c9bac13d0db8e6dc025'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--e1ac4045.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '7894c59114b546e8aeb97621c1c31836'
                        deleted: true
                        key: {
                            application_file: '1e67f7a3e2304c04af0212820fd25a38'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '95046bb677d849cda35412cd9e47352e'
                        deleted: true
                        key: {
                            application_file: '193573b5903543f4b86e85dd2a2d803a'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a21d2f879aa7492ead02b525b6521a49'
                        key: {
                            application_file: '0bf0a37293ac475387b29f26ad711eee'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'a7e066da560a41c9801a346f098e1e0a'
                        key: {
                            endpoint: 'x_snc_nsu_examples_user_profile.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a8b83933b6174516adff83535e9460e7'
                        key: {
                            name: 'x_snc_nsu_examples/main.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b030eca6a5084047b7ef2ea5223be015'
                        key: {
                            application_file: 'f465a2b8b04a448dbaf049d1c240e462'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'b60c205f38d9416091dfc9c3c83710ee'
                        key: {
                            application_file: 'a7e066da560a41c9801a346f098e1e0a'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd82521d8fd934b84985334aca6e864e2'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-themes--0e461cb4.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'e037bdebed1f4f5baed85905321880e7'
                        key: {
                            name: 'x_snc_nsu_examples_user_profile.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e59540fd04d345e1a6aed8378f3a115d'
                        key: {
                            application_file: '726a4291b7f34c9bac13d0db8e6dc025'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'e73f55b17b6d41fb950bb3a47c1f9c7f'
                        deleted: true
                        key: {
                            application_file: 'f23589c8ab264f519d6390de96cccc83'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f23589c8ab264f519d6390de96cccc83'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--1be5e29d.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f465a2b8b04a448dbaf049d1c240e462'
                        key: {
                            name: 'x_snc_nsu_examples/main'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'fa20182526304932b5d26d75a491fbb0'
                        key: {
                            application_file: 'd82521d8fd934b84985334aca6e864e2'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                ]
            }
        }
    }
}
