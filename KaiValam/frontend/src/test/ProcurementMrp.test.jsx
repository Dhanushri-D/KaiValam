import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ProcurementView } from '../pages/erp/ProcurementView';
import { useErp } from '../context/ErpContext';

vi.mock('../context/ErpContext', () => ({
  useErp: vi.fn(),
}));

vi.mock('../components/Modal', () => ({
  Modal: ({ open, title, children }) => (
    open ? <div role="dialog" aria-label={title}>{children}</div> : null
  ),
}));

describe('Artisan material requirements', () => {
  const addManualMrpRequirement = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    addManualMrpRequirement.mockResolvedValue(true);
    useErp.mockReturnValue({
      state: {
        rawMaterials: [],
        mrpRequirements: [],
        externalQuotes: [],
        supplierQuotes: [],
        suppliers: [],
        purchaseOrders: [],
        bulkGroups: [],
        artisans: [],
      },
      aggregatedMrp: [],
      addManualMrpRequirement,
      deleteManualMrpRequirement: vi.fn(),
      updateMrpLineQty: vi.fn(),
      addExternalSupplierQuote: vi.fn(),
      updateExternalSupplierQuote: vi.fn(),
      deleteExternalSupplierQuote: vi.fn(),
      createPurchaseOrder: vi.fn(),
      deletePurchaseOrder: vi.fn(),
      updateProcurementStatus: vi.fn(),
      confirmGoodsReceipt: vi.fn(),
      createBulkGroup: vi.fn(),
      toggleBulkParticipantConfirm: vi.fn(),
      executeBulkPurchase: vi.fn(),
    });
  });

  it('lets a new artisan create a personal material and requirement without seeded inventory', async () => {
    render(<ProcurementView artisanMode />);

    expect(screen.getByText('No material requirements yet. Add your own requirements to get started.'))
      .toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Manual Requirement/i }));

    fireEvent.change(screen.getByLabelText('Batch / Purpose (optional)'), {
      target: { value: 'New crochet order' },
    });
    fireEvent.change(screen.getByLabelText('Material Name *'), {
      target: { value: 'Cotton yarn' },
    });
    fireEvent.change(screen.getByLabelText('Material category'), {
      target: { value: 'Yarn' },
    });
    fireEvent.change(screen.getByLabelText('Material unit'), {
      target: { value: 'kg' },
    });
    fireEvent.change(screen.getByLabelText('Required Quantity *'), {
      target: { value: '3' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add Requirement' }));

    await waitFor(() => {
      expect(addManualMrpRequirement).toHaveBeenCalledWith(
        expect.objectContaining({
          productName: 'New crochet order',
          materialName: 'Cotton yarn',
          materialCategory: 'Yarn',
          materialUnit: 'kg',
          requiredQty: '3',
          createMaterial: true,
        })
      );
    });
  });
});
