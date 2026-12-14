

// The title screen stands between a loaded build and playable input, so every
// review walks through the same door a player does.
export async function enterHotel(page){
 const opening=page.locator('#opening');
 if(!await opening.count())return false;
 if(!await opening.isVisible().catch(()=>false))return false;
 await page.keyboard.press('Enter');
 await opening.waitFor({state:'hidden',timeout:15000});
 return true;
}
