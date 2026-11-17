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
                        table: 'sys_ux_lib_asset'
                        id: '063a3398a66842e88792df4112cea795'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--7f5890ee'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0ceb1b15c6f44d34867e610b394b54be'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--7f5890ee.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '18d8af3145d0402c8b1e54754d4febc3'
                        key: {
                            application_file: '0ceb1b15c6f44d34867e610b394b54be'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '1be7c47bbc41422b9e9357d0e5f29f44'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--0686c26c'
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
                        key: {
                            name: 'x_snc_nsu_examples/index.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6722b54d40eb4ed78abcf65e9c2bd744'
                        key: {
                            application_file: '9d1eb351ac9c4c06b543bba70d82a55f'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '6df09a723ff84bc39ad7d01c5c5f310e'
                        key: {
                            application_file: 'a3079fd1cb304d53b17aad70fc2855ec'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '87655e028f9e40f3ba2480ca06a1342a'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--06b6a5f7.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '95bd657530bc45e599c18db0f0c62e60'
                        key: {
                            application_file: '87655e028f9e40f3ba2480ca06a1342a'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '9d1eb351ac9c4c06b543bba70d82a55f'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--0686c26c.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a3079fd1cb304d53b17aad70fc2855ec'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--06b6a5f7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a561f89c72064ff88ead510f2cf74272'
                        key: {
                            application_file: '063a3398a66842e88792df4112cea795'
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
                        id: 'abf110201d51494a8f2ddd982eb03973'
                        key: {
                            application_file: '1be7c47bbc41422b9e9357d0e5f29f44'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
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
                        table: 'sys_ux_lib_asset'
                        id: 'e3fe64e1197a4f06a278605270897d82'
                        key: {
                            name: 'x_snc_nsu_examples/index'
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
