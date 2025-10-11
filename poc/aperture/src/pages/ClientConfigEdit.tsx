import { useEffect, useState } from "react";
import { ConfigEditor } from "../components/ConfigEditor";
import apiClient from "../utils/api/ApiClientFactory";
import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router";
import { error } from '@tauri-apps/plugin-log';

const CONFIG_FILE: string = "default.conf";



function ClientConfigEdit() {
    const [content, setContent] = useState<string>("")
    const navigate = useNavigate();
    useEffect(() => {
        apiClient.readConfig(CONFIG_FILE)
            .then(setContent)
            .catch((_) => {
                apiClient.createDefaultConfig(CONFIG_FILE).then(() => {
                    apiClient.readConfig(CONFIG_FILE)
                    .then(setContent)
                    .catch(e => error("Cannot read default config: " + e))
                }).catch(e => error("Cannot create default config at " + CONFIG_FILE + ": " + e));
                
            });
    }, []);
    return(
        <Box
            sx={{ height: "100vh", display: "flex", flexDirection: "column", padding: "10px" }}
        >
            <Box sx={{ height: "80%", flexGrow: 1}}>
                <ConfigEditor
                content={content}
                setContent={async (newContent) => {
                    setContent(newContent);
                    apiClient.updateConfigString(newContent)
                        .catch((e) => error(e));
                }}
                save={apiClient.commitConfig}
                validate={apiClient.validateConfig}
            />
                
            </Box>
            <Box sx={{ height: "20%", flexGrow: 1, marginTop: "16px"}}>
                <Button
                    onClick={() => {
                        apiClient.endConfigSession();
                        navigate("/");
                    }}
                    variant="contained"
                >Back to login</Button>
            </Box>
            
        </Box>
        
    )
}
export default ClientConfigEdit;