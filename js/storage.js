const StorageHelper = {
    getProfiles: () => JSON.parse(localStorage.getItem('fe_profiles')) || [],
    
    saveProfiles: (profiles) => localStorage.setItem('fe_profiles', JSON.stringify(profiles)),
    
    addProfile: (name) => {
        const profiles = StorageHelper.getProfiles();
        const newProfile = { id: Date.now(), name, stars: 0, rewards: [] };
        profiles.push(newProfile);
        StorageHelper.saveProfiles(profiles);
        return newProfile;
    },

    updateProfile: (updatedProfile) => {
        let profiles = StorageHelper.getProfiles();
        profiles = profiles.map(p => p.id === updatedProfile.id ? updatedProfile : p);
        StorageHelper.saveProfiles(profiles);
    }
};

const BiblicalRewards = [
    "Jesús dijo: 'Yo soy la luz del mundo'. (Juan 8:12)",
    "'El Señor es mi pastor, nada me falta'. (Salmo 23:1)",
    "'Dejen que los niños vengan a mí'. (Mateo 19:14)",
    "'Todo lo puedo en Cristo que me fortalece'. (Filipenses 4:13)"
];