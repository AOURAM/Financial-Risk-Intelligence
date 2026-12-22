export type Language="en"|"fr";
export type Label=[string,string];
export type Section="general"|"security"|"notifications"|"privacy"|"account"|"restrictions"|"sessions";
export type Preferences={date:"dmy"|"iso"|"mdy";number:"fr"|"en";reportLanguage:"interface"|"en"|"fr";reportFormat:"pdf"|"xlsx"|"csv";notifications:Record<string,{inApp:boolean;email:boolean}>};
