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
                    'node_modules/@servicenow/ui-react/dist/NowListFilters.css': {
                        table: 'sys_ux_theme_asset'
                        id: '4cec68526f5f4cf19d410656ad28a89d'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'fb7033e63b164f58b6bc8874ac25d522'
                    }
                }
                composite: [
                    {
                        table: 'sys_ux_lib_asset'
                        id: '063a3398a66842e88792df4112cea795'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--7f5890ee'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0ceb1b15c6f44d34867e610b394b54be'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--7f5890ee.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '1532b1dc6ca14f0697b27d5494cdaafe'
                        deleted: true
                        key: {
                            application_file: '1e9e23f99d5346358ed844a0711335a7'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '18d8af3145d0402c8b1e54754d4febc3'
                        deleted: true
                        key: {
                            application_file: '0ceb1b15c6f44d34867e610b394b54be'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '19f38a2c213841c3a400c3e7c5bc546c'
                        key: {
                            application_file: 'a7b91568dd2c468cab7ee754a686ab89'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '1e9e23f99d5346358ed844a0711335a7'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--47834a34'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '24cf1ca8f32245879a9fadf5fb5c75f4'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--97653226.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '385fe5e9b55d49558c355c9aa649372e'
                        key: {
                            application_file: '24cf1ca8f32245879a9fadf5fb5c75f4'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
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
                        id: '51324e7fbf324dcea885df3c2de03458'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/index.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a03cc2bc136c4170b67e9488bf8cdc9e'
                        key: {
                            application_file: 'f30305dfa6e9412aa7a2c2446c7038b5'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a561f89c72064ff88ead510f2cf74272'
                        deleted: true
                        key: {
                            application_file: '063a3398a66842e88792df4112cea795'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a7b91568dd2c468cab7ee754a686ab89'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--b00a3de1'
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
                        id: 'bd1b0109be094ed09f6d7a0b311c334e'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--47834a34.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'dbccc7b61c8749c3b91952a93794e670'
                        deleted: true
                        key: {
                            application_file: 'bd1b0109be094ed09f6d7a0b311c334e'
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
                        table: 'sys_ux_lib_asset'
                        id: 'e3fe64e1197a4f06a278605270897d82'
                        deleted: true
                        key: {
                            name: 'x_snc_nsu_examples/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f30305dfa6e9412aa7a2c2446c7038b5'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--97653226'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f3cccd59625d4cab96883acd9d36868b'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--b00a3de1.js.map'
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
                        id: 'f5c63f4907024bf2ba97a3b27c221b60'
                        key: {
                            application_file: 'f3cccd59625d4cab96883acd9d36868b'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                ]
            }
        }
    }
}
