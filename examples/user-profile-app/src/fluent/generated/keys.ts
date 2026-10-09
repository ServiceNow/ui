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
                    'node_modules/@servicenow/nui-react/dist/NowList.css': {
                        table: 'sys_ux_theme_asset'
                        id: '2cbe498a352a480683ef422a63fbb964'
                    }
                    'node_modules/@servicenow/nui-react/dist/NowListFilters.css': {
                        table: 'sys_ux_theme_asset'
                        id: '9e20210a69384432b6b42eaebd2f02bd'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'fb7033e63b164f58b6bc8874ac25d522'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '0be3e28667b147c4a7870166df743905'
                        key: {
                            application_file: 'e22e77928546439bb40664be33223e0e'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '388585ca81664df089a97d2fb9532dc8'
                        key: {
                            application_file: 'f3957b8b6ebf4495a7026c185dafc020'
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
                        key: {
                            name: 'x_snc_nsu_examples/index.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '694e753d5cc04a31a631aee57a64eb67'
                        key: {
                            application_file: '75aa6ccdb1a34d55ac7868d066e26e9c'
                            source_artifact: 'e037bdebed1f4f5baed85905321880e7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '75aa6ccdb1a34d55ac7868d066e26e9c'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--c0c01dd7'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'bd947342add049fe8a80fad9d539c651'
                        key: {
                            application_file: 'd679c5972fa44d72b59d55e9ddb29dae'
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
                        table: 'sys_ux_lib_asset'
                        id: 'd679c5972fa44d72b59d55e9ddb29dae'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--6ee027d2'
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
                        id: 'e22e77928546439bb40664be33223e0e'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-react-dom--c0c01dd7.js.map'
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
                        id: 'f3957b8b6ebf4495a7026c185dafc020'
                        key: {
                            name: 'x_snc_nsu_examples/vendor-@radix-ui-react-icons--6ee027d2.js.map'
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
