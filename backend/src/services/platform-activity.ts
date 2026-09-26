import { PlatformActivityLogModel } from "../models/PlatformActivityLog";
export async function listPlatformActivity(){return PlatformActivityLogModel.find().sort({createdAt:-1}).limit(100).populate("actorId","displayName email").lean();}
export async function recordPlatformActivity(input:{actorId:string;action:string;resourceType:string;resourceId?:string;summary:string}){await PlatformActivityLogModel.create(input);}
