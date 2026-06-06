import { AdversarialService } from '../server/adversarialService.js';
import dotenv from 'dotenv';
dotenv.config();

(async () => {
    try {
        console.log("Calling hone...");
        const result = await AdversarialService.hone("test jd");
        console.log(result);
    } catch(e) {
        console.error(e);
    }
})();
