import { NextFunction, Request, Response } from "express";

import {
  assignDelegateRole,
  createProductForAdmin,
  listKdsQueue,
  listProductsForAdmin,
  listStudentsForAdmin,
  updateProductForAdmin
} from "../services/admin.service";
import {
  assignDelegateBodySchema,
  assignDelegateParamsSchema,
  createProductBodySchema,
  updateProductBodySchema,
  updateProductParamsSchema
} from "../validators/admin.validator";
import { AppError } from "../errors/app-error";
import { queueTicketReprint } from "../services/ticket-print-worker.service";
import { buildTicketPdf, createTestTicketOrder, printOrderTicket } from "../services/ticket-printer.service";
import { z } from "zod";

const reprintTicketParamsSchema = z.object({
  orderId: z.string().uuid()
});

export async function listStudentsAdminController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listStudentsForAdmin();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function assignDelegateController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { studentId } = assignDelegateParamsSchema.parse(req.params);
    const body = assignDelegateBodySchema.parse(req.body);
    const result = await assignDelegateRole(studentId, body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listKdsQueueController(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await listKdsQueue();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listProductsAdminController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listProductsForAdmin();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createProductAdminController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = createProductBodySchema.parse(req.body);
    const result = await createProductForAdmin(body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateProductAdminController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId } = updateProductParamsSchema.parse(req.params);
    const body = updateProductBodySchema.parse(req.body);
    const result = await updateProductForAdmin(productId, body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function printTestTicketController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await printOrderTicket(createTestTicketOrder());
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Unable to print test ticket", error);
    next(new AppError("No se pudo conectar con la impresora. Revisa que el servidor tenga red hacia 192.168.30.10:9100.", 502));
  }
}

export async function previewTestTicketController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pdf = buildTicketPdf(createTestTicketOrder());
    res
      .status(200)
      .set({
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline; filename=\"ticket-prueba.pdf\"",
        "Content-Length": String(pdf.length)
      })
      .send(pdf);
  } catch (error) {
    next(error);
  }
}

export async function reprintOrderTicketController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderId } = reprintTicketParamsSchema.parse(req.params);
    const result = await queueTicketReprint(orderId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
