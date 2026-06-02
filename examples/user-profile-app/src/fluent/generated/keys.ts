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
                    package_json: {
                        table: 'sys_module'
                        id: 'fb7033e63b164f58b6bc8874ac25d522'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '08d18889489448c29523bcef9db9f414'
                        key: {
                            application_file: '606075827f014d07a755ecd9e9af0f26'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '193573b5903543f4b86e85dd2a2d803a'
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
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--003b9c7e'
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
                        key: {
                            application_file: '193573b5903543f4b86e85dd2a2d803a'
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
                        table: 'sn_glider_source_artifact'
                        id: 'e037bdebed1f4f5baed85905321880e7'
                        key: {
                            name: 'x_snc_nsu_examples_user_profile.do - BYOUI Files'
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
                ]
            }
        }
    }
}
