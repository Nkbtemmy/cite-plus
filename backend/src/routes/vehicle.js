import express from 'express';
import VehicleController from '../controllers/vehicle.js';
import AuthMiddleware from '../middlewares/checker.js';

const router = express.Router();

router.use('/planner/vehicles', AuthMiddleware.authenticate, AuthMiddleware.isPlanner);

router.get('/planner/vehicles',               VehicleController.list);
router.post('/planner/vehicles',              VehicleController.create);
router.get('/planner/vehicles/:vehicleId',    VehicleController.getOne);
router.patch('/planner/vehicles/:vehicleId',  VehicleController.update);
router.delete('/planner/vehicles/:vehicleId', VehicleController.remove);

export default router;
