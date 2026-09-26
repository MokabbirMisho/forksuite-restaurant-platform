import { PlanModel } from "../models/Plan";
export async function listPlatformPlans(){return PlanModel.find({isActive:true}).sort({monthlyPriceCents:1}).lean();}
export async function createPlatformPlan(input:{key:string;name:string;description:string;monthlyPriceCents:number;features:string[]}){const plan=await PlanModel.create(input);return plan.toObject();}
export async function updatePlatformPlan(id:string,input:{name?:string;description?:string;monthlyPriceCents?:number;features?:string[]}){return PlanModel.findByIdAndUpdate(id,{$set:input},{new:true,runValidators:true}).lean();}
