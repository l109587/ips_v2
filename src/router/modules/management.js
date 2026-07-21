const managementRouter = [
  {
    path: "/management",
    name: "management",
    meta: { title: "管理", authRequired: true },
    children: [
      {
        path: "/management/contract-management",
        name: "contract-management",
        meta: { title: "合同管理", authRequired: true },
        component: () => import("@/views/management/contract-management/index"),
      },
      {
        path: "/management/investigation-protection",
        name: "investigation-protection",
        meta: { title: "调查保护", authRequired: true },
        component: () =>
          import("@/views/management/investigation-protection/index"),
      },
      {
        path: "/management/contract-detail/:contractId",
        name: "contract-detail",
        meta: { title: "合同详情", authRequired: true },
        component: () => import("@/views/management/contract-management/contract-detail"),
      },
      {
        path: "/management/investigation-protection-detail/:taskId",
        name: "investigation-protection-detail",
        meta: { title: "调查保护详情", authRequired: true },
        component: () =>
          import("@/views/management/investigation-protection/detail"),
      },
    ],
  },
];
export default managementRouter;
