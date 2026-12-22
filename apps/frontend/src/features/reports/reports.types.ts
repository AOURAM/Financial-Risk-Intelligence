import type {Language,DashboardMode} from "../dashboard/dashboardData";
export type Label=[string,string];
export type SectionId="summary"|"health"|"credit"|"fraud"|"cash"|"bankruptcy"|"history"|"simulation"|"contract"|"method";
export type TemplateId=SectionId|"comprehensive"|"custom";
export type Format="pdf"|"csv"|"xlsx";
export type Config={template:TemplateId;title:string;year:string;language:Language;sections:SectionId[];format:Format;charts:boolean;contractId:string};
export type ReportRow={label:string;value:number|string|null;unit:string;source:string;period?:string};
export type ReportSection={id:SectionId;title:string;kind:"reference"|"calculated"|"hypothetical"|"disclosure";rows:ReportRow[];notes:string[];status:"available"|"partial"|"unavailable"};
export type Snapshot={id:string;createdAt:string;companyId:string;company:string;currency:string;framework:string;mode:DashboardMode;config:Config;sections:ReportSection[];archived:boolean};
