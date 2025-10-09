import { useEffect, useState } from "react";
import { ConfigEditor } from "../components/ConfigEditor";
import apiClient from "../utils/api/ApiClientFactory";
import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router";

const CONFIG_FILE: string = "default.conf";

function ClientConfigEdit() {
    const [content, setContent] = useState<string>("")
    const navigate = useNavigate();
    async function save() {
        apiClient.saveConfig(content, CONFIG_FILE)
            .catch((e) => {throw e})
            
    }
    useEffect(() => {
        apiClient.readConfig(CONFIG_FILE)
            .then(res => setContent(res))
            .catch((e) => {
                console.log(e);
            });
    }, []);
    return(
        <Box>
            <ConfigEditor
            content={content}
            setContent={setContent}
            save={save}
        />
        <Button
            onClick={() => navigate("/")}
        >Back to login</Button>
        </Box>
        
    )
}
export default ClientConfigEdit;