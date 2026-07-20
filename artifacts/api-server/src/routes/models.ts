import { Router, type IRouter } from "express";

const router: IRouter = Router();

const MODELS = [
  {
    id: "moestika-flash",
    name: "Moestika Flash",
    description: "Cepat dan efisien untuk tugas sehari-hari",
    free: true,
  },
  {
    id: "moestika-pro",
    name: "Moestika Pro",
    description: "Lebih cerdas untuk analisis mendalam",
    free: true,
  },
  {
    id: "moestika-code",
    name: "Moestika Code",
    description: "Dioptimalkan untuk coding dan debugging",
    free: true,
  },
];

router.get("/models", (_req, res) => {
  res.json({ models: MODELS });
});

export default router;
