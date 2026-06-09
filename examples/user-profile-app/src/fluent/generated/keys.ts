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
                        id: '2d669c9f3a8a4d0aadf3982e6ff890df'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--985ed910.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '3a812079985540618bf949c45083cd84'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--985ed910'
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
                        id: '72c580e03adf4a529043480f44f83130'
                        key: {
                            application_file: 'ff59f5782ded48ba92871a8068b9356e'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '7be5a28871d74e66b3f58804566ff900'
                        key: {
                            application_file: 'c07514bf93df4d96a2ebd466e2b97519'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '8dfc0e344aea4767b6bc150be0cee6af'
                        key: {
                            application_file: '2d669c9f3a8a4d0aadf3982e6ff890df'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '92649b7a55474d04b05724c53d61b584'
                        key: {
                            application_file: 'f653add35b954893accf83ca55af699e'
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
                        id: 'c07514bf93df4d96a2ebd466e2b97519'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--3b5a3103.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'c4bbc816acf74be0a86ab40e24970d33'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'd1f51b20651f4a3ebb61e69f86f18d29'
                        key: {
                            application_file: '3a812079985540618bf949c45083cd84'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'dae3170297e448fba49cb9940b485ec8'
                        key: {
                            application_file: 'c4bbc816acf74be0a86ab40e24970d33'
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
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f653add35b954893accf83ca55af699e'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--da6dc626'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'ff59f5782ded48ba92871a8068b9356e'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--da6dc626.js.map'
                        }
                    },
                ]
            }
        }
    }
}
