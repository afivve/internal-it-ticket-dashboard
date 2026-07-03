"use server";

import { userRepository } from "@/lib/modules/user/user.repository";




export async function getUsers() {
    return userRepository.findUsers();
}

export async function getITStaffUsers() {
    return userRepository.findITStaff();
}

